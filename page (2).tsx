"use client";

import { useEffect, useState, useRef, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { 
  Mic, Video, VideoOff, MicOff, 
  ChevronRight, MessageSquare, Loader2,
  Trophy, Zap, Activity, Quote
} from "lucide-react";
import { generateMockInterviewQuestions } from "@/ai/flows/mock-interview-generation";
import { analyzeResponseWithGroq } from "@/ai/flows/groq-analysis-flow";
import { useToast } from "@/hooks/use-toast";
import { db, auth } from "@/firebase/config";
import { collection, addDoc, doc, updateDoc, arrayUnion, serverTimestamp } from "firebase/firestore";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// --- Constants ---
const FILLER_WORDS = ["um", "uh", "like", "you know", "basically", "actually", "sort of", "kind of"];
const PAUSE_THRESHOLD_DB = -50;
const LONG_PAUSE_MS = 2000;

function InterviewSessionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get("role") || "Software Engineer";
  const { toast } = useToast();

  // --- State Management ---
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSessionActive, setIsSessionActive] = useState(false);
  
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [responses, setResponses] = useState<any[]>([]);
  const [lastAnalysis, setLastAnalysis] = useState<any>(null);

  // --- Real-time Metrics ---
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [fillerCount, setFillerCount] = useState(0);
  const [totalPauses, setTotalPauses] = useState(0);
  const [longPauses, setLongPauses] = useState(0);
  const [confidenceScore, setConfidenceScore] = useState(100);

  // --- Refs ---
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const pauseStartRef = useRef<number | null>(null);
  const transcriptBufferRef = useRef<string>("");
  const isRecordingRef = useRef(false);
  const isSessionActiveRef = useRef(false);

  useEffect(() => {
  isSessionActiveRef.current = isSessionActive;
}, [isSessionActive]);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  // --- Resource Cleanup Function ---
 const stopAllResources = useCallback(() => {
  // Stop stream
  if (streamRef.current) {
    streamRef.current.getTracks().forEach(track => {
      try {
        track.stop();
      } catch (e) {}
    });
    streamRef.current = null;
  }

  // 🆕 IMPORTANT: clear video element
  if (videoRef.current) {
    videoRef.current.srcObject = null;
  }

  // Stop speech recognition
  if (recognitionRef.current) {
    try {
      recognitionRef.current.stop();
    } catch (e) {}
    recognitionRef.current = null;
  }

  // Close audio context
  if (audioContextRef.current) {
    try {
      if (audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    } catch (e) {}
    audioContextRef.current = null;
  }

  setIsRecording(false);
}, []);

  // --- Audio Analysis Loop ---
  useEffect(() => {
    let animationFrameId: number;

    const analyzeAudio = () => {
      if (!isRecordingRef.current || !analyserRef.current) {
        animationFrameId = requestAnimationFrame(analyzeAudio);
        return;
      }

      const dataArray = new Float32Array(analyserRef.current.fftSize);
      analyserRef.current.getFloatTimeDomainData(dataArray);

      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i] * dataArray[i];
      }
      const rms = Math.sqrt(sum / dataArray.length);
      const dbValue = 20 * Math.log10(rms);

      if (dbValue < PAUSE_THRESHOLD_DB) {
        if (!pauseStartRef.current) pauseStartRef.current = Date.now();
      } else if (pauseStartRef.current) {
        const duration = Date.now() - pauseStartRef.current;
        if (duration > 500) {
          setTotalPauses(prev => prev + 1);
          if (duration > LONG_PAUSE_MS) {
            setLongPauses(prev => prev + 1);
          }
        }
        pauseStartRef.current = null;
      }

      animationFrameId = requestAnimationFrame(analyzeAudio);
    };

    if (isRecording) {
      analyzeAudio();
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isRecording]);

  // --- Hardware Initialization & Cleanup ---
  useEffect(() => {
    async function initHardware() {
      try {

        setupSpeechRecognition();
        
        const result = await generateMockInterviewQuestions({ jobRole: role });
        if (result.questions && result.questions.length > 0) {
          setQuestions(result.questions);
        }
      } catch (err) {
        console.error("Hardware Init Error:", err);
        toast({ title: "Hardware Error", description: "Camera or Mic access is required.", variant: "destructive" });
      } finally {
        setIsInitializing(false);
      }
    }
    initHardware();

    // Tab visibility change handler
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAllResources();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopAllResources();
    };
  }, [role, toast, stopAllResources]);

  useEffect(() => {
  const handleBeforeUnload = () => {
    stopAllResources();
  };

  window.addEventListener("beforeunload", handleBeforeUnload);

  return () => {
    window.removeEventListener("beforeunload", handleBeforeUnload);
  };
}, [stopAllResources]);

useEffect(() => {
  return () => {
    stopAllResources();
  };
}, [stopAllResources]);

  useEffect(() => {
    if (!isInitializing && videoRef.current && streamRef.current && videoEnabled) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isInitializing, videoEnabled]);

  const setupSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    
   recognition.onend = () => {
  if (isSessionActiveRef.current) {
    try {
      recognition.start();
    } catch {}
  }
};

recognition.onerror = (event: any) => {
  console.warn("Speech error:", event.error);

  if (event.error === "not-allowed") {
    stopAllResources();
    return;
  }

  if (isSessionActiveRef.current) {
    try {
      recognition.start();
    } catch {}
  }
};

    recognition.onresult = (event: any) => {
  if (!isRecordingRef.current) return; // ✅ gate at top

  let interim = "";

  for (let i = event.resultIndex; i < event.results.length; ++i) {
    const result = event.results[i];
    const text = result[0].transcript;

    if (result.isFinal) {
      transcriptBufferRef.current += text + " ";

      const words = text.toLowerCase().split(/\s+/);
      const foundFillers = words.filter((w: string) => FILLER_WORDS.includes(w));
      if (foundFillers.length > 0) {
        setFillerCount(prev => prev + foundFillers.length);
      }
    } else {
      interim += text;
    }
  }

  setTranscript(transcriptBufferRef.current);
  setInterimTranscript(interim);

  const deduction = (fillerCount * 2) + (longPauses * 5);
  setConfidenceScore(Math.max(40, 100 - deduction));
};

    recognitionRef.current = recognition;
  };

  const toggleRecording = async () => {
  if (isRecording) {
    // ⛔ STOP RECORDING ONLY (not camera, not engine)
    setIsRecording(false);
    return;
  }

  try {
    // 🔥 START SESSION (only once)
    if (!isSessionActive) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // audio setup
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      // 🔥 START speech recognition ONCE
      recognitionRef.current?.start();

      setIsSessionActive(true);
    }

    // 🧠 RESET transcript for new question
    transcriptBufferRef.current = "";
    setTranscript("");
    setInterimTranscript("");
    setFillerCount(0);
    setTotalPauses(0);
    setLongPauses(0);
    setConfidenceScore(100);

    // 🎤 Start recording for this question
    setIsRecording(true);

  } catch (err) {
    console.error("Start failed:", err);
  }
};

  const handleNext = async () => {
    setIsFinishing(true);
  if (isRecording) {
  setIsRecording(false);
  isRecordingRef.current = false; // 🔥 sync ref immediately
}

    const finalTranscript = (transcriptBufferRef.current + interimTranscript).trim() || "[No speech captured]";

    const responseData = {
      question: questions[currentIdx],
      transcript: finalTranscript,
      filler_count: fillerCount,
      total_pauses: totalPauses,
      long_pauses: longPauses,
      confidence_score: confidenceScore,
      role: role
    };

    try {
      const analysis = await analyzeResponseWithGroq(responseData);
      setLastAnalysis(analysis);

      const fullResponse = { ...responseData, analysis };
      setResponses(prev => [...prev, fullResponse]);

      const user = auth.currentUser;
      if (user) {
        let activeId = interviewId;
        if (!activeId) {
          const docRef = await addDoc(collection(db, "users", user.uid, "interviews"), {
            userId: user.uid,
            role: role,
            questions: questions,
            responses: [],
            status: "in-progress",
            createdAt: serverTimestamp(),
          });
          activeId = docRef.id;
          setInterviewId(activeId);
        }

        const sessionRef = doc(db, "users", user.uid, "interviews", activeId);
        updateDoc(sessionRef, {
          responses: arrayUnion({ ...fullResponse, timestamp: new Date().toISOString() })
        }).catch(err => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: sessionRef.path,
            operation: 'update',
            requestResourceData: fullResponse
          }));
        });

        if (currentIdx === questions.length - 1) {
          updateDoc(sessionRef, { status: "completed" });
          // Stop all hardware before navigation
          stopAllResources();

        // small delay to ensure cleanup
        setTimeout(() => {
          router.push(`/dashboard/report/${activeId}?role=${encodeURIComponent(role)}`);
        }, 100);
        }
      }

      if (currentIdx < questions.length - 1) {
        setCurrentIdx(prev => prev + 1);
        setProgress(((currentIdx + 2) / questions.length) * 100);
        
        transcriptBufferRef.current = "";
        setTranscript("");
        setInterimTranscript("");
        setFillerCount(0);
        setTotalPauses(0);
        setLongPauses(0);
        setConfidenceScore(100);
      }
    } catch (error) {
      console.error("Analysis Error:", error);
      toast({ title: "Analysis Error", description: "Moving to next question.", variant: "destructive" });
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(prev => prev + 1);
      }
    } finally {
      setIsFinishing(false);
    }
  };

  if (isInitializing) {
    return (
      <div className="h-[calc(100vh-160px)] flex items-center justify-center flex-col gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Initializing AI Simulation Engine...</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col gap-4 animate-fade-in relative max-w-[1600px] mx-auto overflow-hidden">
      {/* --- Top Header Section --- */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white font-black text-lg">
            {currentIdx + 1}
          </div>
          <div>
            <h1 className="text-xl font-bold font-headline capitalize">{role} Simulation</h1>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
              <span className={`h-1.5 w-1.5 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
              {isRecording ? "Listening & Analyzing Live" : "Microphone Standby"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 bg-white/5 px-4 py-2 rounded-xl border border-white/10 backdrop-blur-sm">
          <div className="w-[140px]">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[9px] font-bold uppercase text-white/40 tracking-wider">Progress</p>
              <span className="text-[10px] font-bold">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-1 bg-white/10" />
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 overflow-hidden">
        {/* --- Left Column: Video & Transcript (8 columns) --- */}
        <div className="lg:col-span-8 flex flex-col gap-4 h-full min-h-0">
          {/* Video Container (Flexible) */}
          <div className="relative flex-1 min-h-0 rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl flex flex-col">
            <div className="relative flex-1 min-h-0">
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className={`w-full h-full object-cover transition-opacity duration-500 ${!videoEnabled ? 'opacity-0' : 'opacity-100'}`} 
              />
              {!videoEnabled && (
                <div className="absolute inset-0 flex items-center justify-center bg-card">
                  <VideoOff className="h-20 w-20 text-white/10" />
                </div>
              )}

              {/* Metrics Overlay */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <div className="bg-black/60 backdrop-blur-xl px-4 py-2 rounded-xl border border-white/10 flex items-center gap-3">
                  <Activity className="h-3 w-3 text-yellow-500" />
                  <div>
                    <p className="text-[8px] font-bold text-white/40 uppercase">Fillers</p>
                    <p className="text-sm font-bold">{fillerCount}</p>
                  </div>
                </div>
                <div className="bg-black/60 backdrop-blur-xl px-4 py-2 rounded-xl border border-white/10 flex items-center gap-3">
                  <Zap className="h-3 w-3 text-blue-500" />
                  <div>
                    <p className="text-[8px] font-bold text-white/40 uppercase">Pauses</p>
                    <p className="text-sm font-bold">{longPauses}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Control Bar */}
            <div className="bg-card/80 backdrop-blur-xl border-t border-white/10 p-4 flex items-center justify-center gap-6 shrink-0">
              <div className="flex gap-2">
                <Button size="icon" variant={videoEnabled ? "outline" : "destructive"} className="h-10 w-10 rounded-xl" onClick={() => setVideoEnabled(!videoEnabled)}>
                  {videoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                </Button>
                <Button size="icon" variant={micEnabled ? "outline" : "destructive"} className="h-10 w-10 rounded-xl" onClick={() => setMicEnabled(!micEnabled)}>
                  {micEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                </Button>
              </div>
              <div className="h-6 w-[1px] bg-white/10 mx-2" />
              <Button 
                className={`h-12 rounded-xl px-12 font-bold text-base transition-all ${isRecording ? "bg-red-600 hover:bg-red-700 shadow-lg shadow-red-900/20" : "bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"}`}
                onClick={toggleRecording}
                disabled={isFinishing}
              >
                {isRecording ? (
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                    Finish Answer
                  </span>
                ) : "Start Answer"}
              </Button>
            </div>
          </div>

          {/* Transcript Section (Bottom Left - Utilizes empty space) */}
          <div className="h-[25%] min-h-[160px] p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col gap-3 shrink-0 overflow-hidden">
            <div className="flex items-center justify-between shrink-0">
              <p className="text-[10px] font-bold text-primary uppercase flex items-center gap-2">
                <MessageSquare className="h-3 w-3" /> Live Transcript
              </p>
              {isRecording && <span className="text-[9px] text-primary animate-pulse font-bold">LISTENING...</span>}
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              {transcript || interimTranscript ? (
                <div className="text-sm text-white/90 leading-relaxed font-medium">
                  <Quote className="h-3 w-3 text-white/20 mb-2 inline-block mr-2" />
                  {transcript}
                  <span className="text-white/40">{interimTranscript}</span>
                </div>
              ) : (
                <p className="text-white/30 italic text-xs">
                  {isRecording ? "Go ahead, I'm listening..." : "Your speech will appear here in real-time once you start answering."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* --- Right Column: Question & Insights (4 columns) --- */}
        <div className="lg:col-span-4 flex flex-col gap-4 h-full min-h-0 overflow-hidden">
          {/* Question Card */}
          <Card className="glass rounded-3xl border-none p-6 shrink-0 bg-primary/5">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2 block">
              Question {currentIdx + 1}
            </span>
            <h2 className="text-lg font-bold font-headline leading-snug text-white/90">
              {questions[currentIdx] || "Preparing next challenge..."}
            </h2>
          </Card>

          {/* AI Result Area (Scrollable) */}
          <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 scrollbar-hide min-h-0">
            {lastAnalysis && (
              <div className="p-6 rounded-3xl bg-primary/10 border border-primary/20 animate-fade-in flex flex-col gap-5">
                <p className="text-[10px] font-bold text-primary uppercase flex items-center gap-2">
                  <Trophy className="h-3 w-3" /> Previous Evaluation
                </p>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-black/40 p-2 rounded-2xl text-center border border-white/5">
                    <p className="text-[8px] text-white/40 uppercase mb-1">Rel.</p>
                    <p className="text-sm font-bold text-green-500">{lastAnalysis.content_scores?.relevance}/10</p>
                  </div>
                  <div className="bg-black/40 p-2 rounded-2xl text-center border border-white/5">
                    <p className="text-[8px] text-white/40 uppercase mb-1">Struc.</p>
                    <p className="text-sm font-bold text-blue-500">{lastAnalysis.content_scores?.structure}/10</p>
                  </div>
                  <div className="bg-black/40 p-2 rounded-2xl text-center border border-white/5">
                    <p className="text-[8px] text-white/40 uppercase mb-1">Depth</p>
                    <p className="text-sm font-bold text-purple-500">{lastAnalysis.content_scores?.depth}/10</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <p className="text-[10px] font-bold text-white/60 mb-1 uppercase">AI Insight</p>
                  <p className="text-xs text-white/80 leading-relaxed italic">
                    {lastAnalysis.summary}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Button */}
          <Button 
            className="w-full h-16 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-lg shadow-xl shadow-primary/20 transition-all active:scale-[0.98] shrink-0"
            onClick={handleNext}
            disabled={isFinishing || questions.length === 0 || isRecording}
          >
            {isFinishing ? (
              <span className="flex items-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin" />
                Analyzing...
              </span>
            ) : currentIdx === questions.length - 1 ? (
              "Complete Session"
            ) : (
              "Submit & Next"
            )}
            {!isFinishing && <ChevronRight className="ml-2 h-5 w-5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function InterviewSessionPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}>
      <InterviewSessionContent />
    </Suspense>
  );
}