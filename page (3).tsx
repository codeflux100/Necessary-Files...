
"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Award, Download, MessageCircle, 
  BarChart3, ChevronRight, Zap, Target, Star, Loader2,
  Activity, Mic2, AlertCircle
} from "lucide-react";
import { db, auth } from "@/firebase/config";
import { doc, getDoc, collection, query, where, orderBy, limit, getDocs } from "firebase/firestore";

export default function InterviewReportPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "Software Engineer";
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReport() {
      let docData = null;
      try {
        const user = auth.currentUser;
        if (!user) {
          setLoading(false);
          return;
        }

        if (params.id && params.id !== 'latest') {
          const docRef = doc(db, "users", user.uid, "interviews", params.id as string);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) docData = docSnap.data();
        } else {
          const q = query(
            collection(db, "users", user.uid, "interviews"),
            orderBy("createdAt", "desc"),
            limit(1)
          );
          const querySnap = await getDocs(q);
          if (!querySnap.empty) docData = querySnap.docs[0].data();
        }
      } catch (err) {
        console.error("Fetch Report Error:", err);
      }
      setData(docData);
      setLoading(false);
    }
    fetchReport();
  }, [params.id]);

  const handleDownloadPDF = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) return (
    <div className="h-screen flex items-center justify-center flex-col gap-4">
      <AlertCircle className="h-12 w-12 text-destructive" />
      <p className="text-muted-foreground">Session data not found.</p>
      <Button onClick={() => window.location.href = '/dashboard'}>Return Home</Button>
    </div>
  );

  const responses = data.responses || [];
  
  const avgConfidence = responses.length > 0
    ? responses.reduce((acc: number, r: any) => acc + (r.confidence_score || 70), 0) / responses.length
    : 0;

  const totalFillers = responses.reduce((acc: number, r: any) => acc + (r.filler_count || 0), 0);
  const totalLongPauses = responses.reduce((acc: number, r: any) => acc + (r.long_pauses || 0), 0);

  return (
    <div className="space-y-8 animate-fade-in print-container">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:mb-8">
        <div>
          <h1 className="text-4xl font-bold font-headline">Interview Intelligence</h1>
          <p className="text-muted-foreground mt-1">Detailed performance metrics for {data.role || role}.</p>
        </div>
        <div className="flex gap-3 print-hidden">
          <Button 
            variant="outline" 
            className="border-white/10 bg-white/5 rounded-xl"
            onClick={handleDownloadPDF}
          >
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8" onClick={() => window.location.href = '/dashboard/start'}>
            Try Again
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass border-none rounded-2xl p-6 text-center print:bg-white print:text-black">
          <p className="text-[10px] font-bold text-white/40 uppercase mb-2 print:text-gray-500">Confidence Score</p>
          <p className="text-4xl font-bold text-primary">{Math.round(avgConfidence)}%</p>
          <p className="text-xs text-muted-foreground mt-2 print:text-gray-400">Based on eye contact & speech</p>
        </Card>
        <Card className="glass border-none rounded-2xl p-6 text-center print:bg-white print:text-black">
          <p className="text-[10px] font-bold text-white/40 uppercase mb-2 print:text-gray-500">Total Filler Words</p>
          <p className="text-4xl font-bold text-yellow-500">{totalFillers}</p>
          <p className="text-xs text-muted-foreground mt-2 print:text-gray-400">Um, uh, like, you know</p>
        </Card>
        <Card className="glass border-none rounded-2xl p-6 text-center print:bg-white print:text-black">
          <p className="text-[10px] font-bold text-white/40 uppercase mb-2 print:text-gray-500">Long Pauses</p>
          <p className="text-4xl font-bold text-blue-500">{totalLongPauses}</p>
          <p className="text-xs text-muted-foreground mt-2 print:text-gray-400">Pauses longer than 2s</p>
        </Card>
        <Card className="glass border-none rounded-2xl p-6 text-center print:bg-white print:text-black">
          <p className="text-[10px] font-bold text-white/40 uppercase mb-2 print:text-gray-500">Completion</p>
          <p className="text-4xl font-bold text-green-500">{responses.length}/{data.questions?.length || 10}</p>
          <p className="text-xs text-muted-foreground mt-2 print:text-gray-400">Answered questions</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Detailed Question Analysis
          </h3>
          <div className="space-y-4">
            {responses.map((resp: any, i: number) => (
              <Card key={i} className="glass border-none rounded-2xl overflow-hidden print:bg-white print:text-black print:border print:border-gray-200">
                <CardHeader className="bg-white/5 border-b border-white/5 p-4 flex flex-row items-center justify-between print:bg-gray-50">
                  <div>
                    <p className="text-[10px] font-bold text-primary uppercase">Question {i + 1}</p>
                    <p className="text-sm font-bold">{resp.question}</p>
                  </div>
                  <div className="bg-primary/20 px-3 py-1 rounded-full text-xs font-bold text-primary">
                    {Math.round(resp.confidence_score || 0)}% Conf.
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-white/40 uppercase print:text-gray-500">Fillers</p>
                      <div className="flex items-center gap-1">
                        <Mic2 className="h-3 w-3 text-yellow-500" />
                        <span className="text-sm font-bold">{resp.filler_count}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-white/40 uppercase print:text-gray-500">Pauses</p>
                      <div className="flex items-center gap-1">
                        <Activity className="h-3 w-3 text-blue-500" />
                        <span className="text-sm font-bold">{resp.total_pauses}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-white/40 uppercase print:text-gray-500">Relevance</p>
                      <span className="text-sm font-bold text-green-500">{resp.analysis?.content_scores?.relevance || 0}/10</span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-white/40 uppercase print:text-gray-500">
                        Structure
                      </p>
                      <span className="text-sm font-bold text-blue-500">
                        {resp.analysis?.content_scores?.structure || 0}/10
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-white/40 uppercase print:text-gray-500">
                        Depth
                      </p>
                      <span className="text-sm font-bold text-purple-500">
                        {resp.analysis?.content_scores?.depth || 0}/10
                      </span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-white/5 print:border-gray-100">
                    <p className="text-xs font-bold text-white/40 uppercase mb-1 print:text-gray-500">Transcript Analysis</p>
                    <p className="text-sm italic text-white/80 leading-relaxed print:text-gray-700">"{resp.analysis?.summary}"</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Target className="h-5 w-5 text-secondary" />
            Speech Insights
          </h3>
          <Card className="glass border-none rounded-2xl p-6 bg-gradient-to-br from-primary/10 to-transparent print:bg-white print:text-black print:border print:border-gray-200">
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-bold">Overall Impression</p>
                <p className="text-sm text-muted-foreground leading-relaxed print:text-gray-600">
                  {totalFillers > 15 
                    ? "Your fluency is currently impacted by high filler word usage. Focus on speaking more slowly to eliminate 'um' and 'like' from your vocabulary."
                    : "Excellent verbal clarity! Your speech is fluid and concise, which project high levels of professional confidence."}
                </p>
              </div>
              <div className="space-y-2 pt-4 border-t border-white/10 print:border-gray-100">
                <p className="text-sm font-bold">Confidence Markers</p>
                <p className="text-sm text-muted-foreground leading-relaxed print:text-gray-600">
                  {avgConfidence > 80 
                    ? "Strong eye contact and volume stability detected throughout the session. You maintain a commanding presence."
                    : "Consider maintaining steadier volume and reducing long pauses to appear more certain in your technical answers."}
                </p>
              </div>
            </div>
          </Card>

          <Card className="glass border-none rounded-2xl p-6 print:bg-white print:text-black print:border print:border-gray-200">
            <p className="text-sm font-bold mb-4">Mastery Progression</p>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-white/60 print:text-gray-500">Communication</span>
                <span className="font-bold">78%</span>
              </div>
              <Progress value={78} className="h-1" />
              <div className="flex justify-between items-center text-xs">
                <span className="text-white/60 print:text-gray-500">Technical Depth</span>
                <span className="font-bold">62%</span>
              </div>
              <Progress value={62} className="h-1" />
              <div className="flex justify-between items-center text-xs">
                <span className="text-white/60 print:text-gray-500">Confidence</span>
                <span className="font-bold">{Math.round(avgConfidence)}%</span>
              </div>
              <Progress value={avgConfidence} className="h-1" />
            </div>
          </Card>
        </div>
      </div>
      <style jsx global>{`
  @media print {
    body {
      background: white !important;
      color: black !important;
    }

    /* Hide buttons */
    button {
      display: none !important;
    }

    .print-hidden {
      display: none !important;
    }

    /* Improve spacing */
    .print-container {
      padding: 40px !important;
    }

    /* Prevent card breaking */
    div {
      break-inside: avoid;
    }

    /* Remove glass effect for PDF */
    .glass {
      background: white !important;
      color: black !important;
      border: 1px solid #e5e7eb !important;
      box-shadow: none !important;
    }

    /* Fix text colors */
    * {
      color: black !important;
    }
  }
`}</style>
    </div>
  );
}
