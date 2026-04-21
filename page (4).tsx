
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { generatePersonalizedQuestions } from "@/ai/flows/personalized-question-generation";
import { useToast } from "@/hooks/use-toast";

export default function ResumeAnalysisPage() {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF document.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result as string;
        const result = await generatePersonalizedQuestions({ resumeDataUri: base64 });
        setQuestions(result.interviewQuestions);
        setIsUploading(false);
      };
    } catch (error) {
      toast({
        title: "Analysis failed",
        description: "Something went wrong during the resume analysis.",
        variant: "destructive",
      });
      setIsUploading(false);
    }
  };

  const handlePracticeNow = () => {
    if (questions.length === 0) return;
    const encodedQuestions = encodeURIComponent(JSON.stringify(questions));
    router.push(`/dashboard/interview-session?role=Personalized%20Resume%20Analysis&customQuestions=${encodedQuestions}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col items-center text-center space-y-2">
        <div className="h-16 w-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4">
          <FileText className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-bold font-headline">Personalized Question Lab</h1>
        <p className="text-muted-foreground max-w-xl">
          Our AI scans your resume to find skill gaps and highlight strengths, crafting a set of interview questions uniquely built for your profile.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <Card className="glass rounded-2xl border-none p-6 text-center space-y-6 h-full flex flex-col justify-center">
          <div className="p-8 border-2 border-dashed border-white/10 rounded-2xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer relative">
            <Upload className="h-10 w-10 text-primary mx-auto mb-4" />
            <h3 className="font-bold text-lg">Upload Resume</h3>
            <p className="text-sm text-muted-foreground mt-1">PDF format supported (Max 5MB)</p>
            <input 
              type="file" 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              onChange={handleFileUpload}
              disabled={isUploading}
            />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>Skills extraction from work history</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>Project impact analysis</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>Personalized technical challenges</span>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold font-headline flex items-center">
            Generated Questions
            {isUploading && <Loader2 className="ml-3 h-5 w-5 animate-spin text-primary" />}
          </h2>
          
          <div className="space-y-4">
            {isUploading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
                ))}
              </div>
            ) : questions.length > 0 ? (
              questions.map((q, idx) => (
                <div key={idx} className="p-5 rounded-2xl glass border-none hover:bg-white/10 transition-all">
                  <span className="text-xs font-bold text-primary uppercase tracking-widest mb-1 block">Question {idx + 1}</span>
                  <p className="text-sm font-medium leading-relaxed">{q}</p>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-12 rounded-2xl bg-white/5 border border-white/5 text-center">
                <AlertCircle className="h-8 w-8 text-white/20 mb-3" />
                <p className="text-muted-foreground">Upload your resume to see personalized questions here.</p>
              </div>
            )}
          </div>

          {questions.length > 0 && (
            <Button 
              className="w-full h-12 rounded-xl bg-secondary hover:bg-secondary/90 shadow-lg shadow-secondary/20"
              onClick={handlePracticeNow}
            >
              Practice These Now
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
