
"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/firebase/config";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Play, History, TrendingUp, Award, Clock, FileText } from "lucide-react";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";

export default function DashboardPage() {
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const firstName = user.displayName?.split(" ")[0] || "User";
        setUserName(firstName);
      }
    });
    return () => unsubscribe();
  }, []);

  const recentInterviews = [
    { id: 1, role: "Senior Frontend Engineer", date: "2 days ago", score: 88, status: "Completed" },
    { id: 2, role: "Product Manager", date: "1 week ago", score: 76, status: "Completed" },
    { id: 3, role: "Backend Developer", date: "2 weeks ago", score: 92, status: "Completed" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-headline">Hello, {userName}!</h1>
          <p className="text-muted-foreground mt-1">Ready to ace your next interview? You&apos;ve completed 3 mock sessions this week.</p>
        </div>
        <Button size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 px-8 shadow-xl shadow-primary/20 purple-glow-hover" asChild>
          <Link href="/dashboard/start">
            <PlusCircle className="mr-2 h-5 w-5" />
            Start Mock Interview
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass rounded-2xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <TrendingUp className="mr-2 h-4 w-4 text-primary" />
              Average Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">85%</div>
            <Progress value={85} className="mt-3 h-2 bg-white/10" />
            <p className="text-xs text-muted-foreground mt-2 font-medium">+5% from last week</p>
          </CardContent>
        </Card>
        
        <Card className="glass rounded-2xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <Clock className="mr-2 h-4 w-4 text-secondary" />
              Practice Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">4.5 hrs</div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">Top 10% of users this month</p>
          </CardContent>
        </Card>

        <Card className="glass rounded-2xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <Award className="mr-2 h-4 w-4 text-yellow-500" />
              Skills Mastered
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12</div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">Recently: React, System Design</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="glass rounded-2xl border-none flex flex-col h-full">
          <CardHeader className="flex flex-row items-center justify-between pb-6">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold">Recent History</CardTitle>
              <CardDescription>Your last few interview performances</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
              View all
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 flex-1">
            {recentInterviews.map((interview) => (
              <div key={interview.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary">
                    <History className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">{interview.role}</h4>
                    <p className="text-xs text-muted-foreground">{interview.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">{interview.score}%</p>
                    <p className="text-[10px] uppercase font-bold text-white/40 tracking-wider">{interview.status}</p>
                  </div>
                  <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass rounded-2xl border-none bg-gradient-to-br from-primary/20 via-card/80 to-secondary/10 overflow-hidden group">
          <CardHeader className="pb-0 pt-8 px-8">
            <CardTitle className="text-2xl font-bold font-headline mb-2">Resume Skill Analyzer</CardTitle>
            <CardDescription className="text-white/60">Upload your resume to generate hyper-personalized interview questions based on your unique experience.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="mt-4 flex justify-center">
              <div className="relative w-full h-40 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center bg-white/5 group-hover:bg-white/10 transition-colors">
                <FileText className="h-10 w-10 text-primary mb-2" />
                <p className="text-sm font-medium">Click or drag to upload PDF</p>
                <Link href="/dashboard/resume" className="absolute inset-0 z-10 opacity-0 cursor-pointer">
                  Upload
                </Link>
              </div>
            </div>
            <Button className="w-full mt-6 bg-white/10 hover:bg-white/20 border-white/10 transition-all rounded-xl" asChild>
              <Link href="/dashboard/resume">
                Try Analyzer
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
