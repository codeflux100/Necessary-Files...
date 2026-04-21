
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { Briefcase, Video, Mic, Shield } from "lucide-react";

export default function StartInterviewPage() {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = () => {
    if (!role) return;
    setIsLoading(true);
    router.push(`/dashboard/interview-session?role=${encodeURIComponent(role)}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold font-headline">Initialize Simulation</h1>
        <p className="text-muted-foreground">Configure your mock interview session.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="glass rounded-2xl border-none">
            <CardHeader>
              <CardTitle className="text-xl">Session Settings</CardTitle>
              <CardDescription>What role are you targeting?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="role">Target Job Role</Label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="role"
                    placeholder="e.g. Senior UX Designer"
                    className="pl-10 h-12 bg-white/5 rounded-xl border-white/10 focus:ring-primary"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </div>
              </div>

              <Button 
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-lg"
                disabled={!role || isLoading}
                onClick={handleStart}
              >
                {isLoading ? "Preparing..." : "Begin Interview"}
              </Button>
            </CardContent>
          </Card>

          <Card className="glass rounded-2xl border-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center">
                <Shield className="mr-2 h-4 w-4 text-green-500" />
                Privacy Guard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your video and audio streams are processed in real-time for analysis. Recordings are stored securely and only accessible by you.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
           <Card className="glass rounded-2xl border-none bg-primary/5">
            <CardHeader>
              <CardTitle className="text-xl">Checklist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4 items-center">
                <div className="h-10 w-10 rounded-xl bg-card border border-white/10 flex items-center justify-center">
                  <Video className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Webcam enabled</p>
                  <p className="text-xs text-muted-foreground">Lighting should be clear</p>
                </div>
              </div>
              <div className="flex gap-4 items-center">
                <div className="h-10 w-10 rounded-xl bg-card border border-white/10 flex items-center justify-center">
                  <Mic className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Microphone ready</p>
                  <p className="text-xs text-muted-foreground">Check for background noise</p>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10">
                <h4 className="text-sm font-bold mb-2">Pro Tip</h4>
                <p className="text-xs text-muted-foreground italic leading-relaxed">
                  "Maintain eye contact with the camera to simulate real engagement. Our AI tracks confidence markers in your facial expression."
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
