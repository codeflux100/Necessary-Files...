"use client";

import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen bg-black overflow-hidden">
      {/* Left side: Branding/Steps */}
      <div className="hidden lg:flex lg:w-1/2 relative p-12 items-center justify-center">
        <div className="w-full max-w-lg aspect-[4/5] relative rounded-[40px] overflow-hidden bg-gradient-to-br from-[#6D28D9] via-[#8B5CF6] to-[#4C1D95] p-12 flex flex-col items-center text-center shadow-2xl border border-white/10">
          <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
          
          <div className="relative z-10 space-y-12 flex flex-col items-center w-full h-full">
            <div className="flex items-center gap-2 mt-auto">
              <div className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white font-headline">TalentForge</span>
            </div>

            <div className="space-y-4">
              <h2 className="text-5xl font-bold leading-tight text-white font-headline">
                Get Started with Us
              </h2>
              <p className="text-white/70 text-lg max-w-[320px] mx-auto">
                Complete these easy steps to register your account.
              </p>
            </div>
            
            <div className="w-full space-y-3 mb-auto">
              <div className="bg-white text-black p-5 rounded-2xl flex items-center gap-4 text-left shadow-lg transform transition-transform hover:scale-[1.02]">
                <div className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold">1</div>
                <span className="font-bold text-sm">Sign up your account</span>
              </div>
              <div className="bg-white/10 text-white/50 p-5 rounded-2xl flex items-center gap-4 text-left border border-white/5">
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">2</div>
                <span className="font-bold text-sm">Set up your workspace</span>
              </div>
              <div className="bg-white/10 text-white/50 p-5 rounded-2xl flex items-center gap-4 text-left border border-white/5">
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">3</div>
                <span className="font-bold text-sm">Set up your profile</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-24 bg-black">
        <div className="w-full max-w-md">
          <AuthForm mode="signup" />
        </div>
      </div>
    </div>
  );
}
