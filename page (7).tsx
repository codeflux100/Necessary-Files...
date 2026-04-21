"use client";

import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen bg-black">
      
      {/* LEFT SIDE */}
      <div className="hidden lg:flex w-1/2 items-center justify-center relative p-10">
        <div className="w-full max-w-xl h-[600px] rounded-[30px] bg-gradient-to-br from-purple-700 via-indigo-600 to-blue-700 p-10 flex flex-col justify-between shadow-2xl relative overflow-hidden">
          
          {/* Glow Overlay */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

          <div className="relative z-10 flex flex-col h-full justify-between">
            
            {/* Branding */}
            <div>
              <h1 className="text-4xl font-bold text-purple-300">
                TalentForge
              </h1>

              <h2 className="text-3xl font-bold text-white mt-6 leading-snug">
                Your personal interview coach,
                <br />
                available 24/7
              </h2>

              <p className="text-white/70 mt-4 max-w-md">
                Practice with AI that listens, watches, and scores — so you walk into every interview ready.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <div className="bg-white/10 text-white p-4 rounded-xl flex items-center gap-3 backdrop-blur-md">
                <span>🎤</span>
                <span className="font-medium">Speech Coaching</span>
              </div>

              <div className="bg-white/10 text-white p-4 rounded-xl flex items-center gap-3 backdrop-blur-md">
                <span>😊</span>
                <span className="font-medium">Emotion Analysis</span>
              </div>

              <div className="bg-white text-black p-4 rounded-xl flex items-center gap-3 font-semibold shadow-lg">
                <span>🧠</span>
                <span>Answer Quality</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 flex items-center justify-center px-6 lg:px-20">
        <div className="w-full max-w-md">
          <AuthForm mode="login" />
        </div>
      </div>
    </div>
  );
}