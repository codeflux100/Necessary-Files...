
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { 
  ArrowRight, Zap, Monitor, Activity, 
  ChevronRight, LayoutDashboard, Briefcase, 
  Code, Brain, Target, Video 
} from "lucide-react";
import { PlaceHolderImages } from "@/app/lib/placeholder-images";
import { NeuralBackground } from "@/components/ui/neural-background";

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === "hero-landing");

  return (
    <div className="min-h-screen bg-black text-white selection:bg-primary/30 selection:text-primary overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="container max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-bold font-headline tracking-tighter">
              TalentForge
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link href="#features" className="text-sm font-medium text-white/60 hover:text-white transition-colors">Features</Link>
              <Link href="#pricing" className="text-sm font-medium text-white/60 hover:text-white transition-colors">Pricing</Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-white/60 hover:text-white transition-colors">
              Sign in
            </Link>
            <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-white rounded-full px-6 purple-glow">
              <Link href="/signup">Sign Up</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 overflow-hidden min-h-screen flex items-center">
        {/* Interactive Neural Network Background */}
        <NeuralBackground />
        
        {/* Ambient Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] aspect-square bg-primary/20 blur-[120px] rounded-full animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] aspect-square bg-secondary/10 blur-[120px] rounded-full animate-pulse-slow delay-700" />
        
        <div className="container max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-widest text-primary uppercase">
              <Zap className="h-3 w-3" /> AI Simulation Engine 3.0
            </div>
            <h1 className="text-6xl md:text-7xl font-bold font-headline leading-[1.1] tracking-tight">
              Land your dream job with <br />
              <span className="text-white/40">structured</span> practice.
            </h1>
            <p className="text-xl text-white/60 max-w-lg leading-relaxed">
              Prepare with real-world interview questions, mock sessions, and domain-specific feedback. High-performance prep for modern professionals.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 px-8 shadow-xl shadow-primary/20 purple-glow-hover group" asChild>
                <Link href="/signup">
                  Start for Free
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 rounded-2xl h-14 px-8" asChild>
                <Link href="/login">View Curriculum</Link>
              </Button>
            </div>
          </div>
          <div className="relative animate-fade-in delay-200">
            <div className="relative rounded-[32px] overflow-hidden border border-white/10 shadow-2xl aspect-[4/5] w-full animate-float">
              <Image 
                src={heroImage?.imageUrl || "https://picsum.photos/seed/talentforge2/800/1200"}
                alt="User Performance Statistics"
                fill
                className="object-cover object-bottom"
                data-ai-hint="data analytics"
              />
              <div className="absolute bottom-6 left-6 right-6 p-6 rounded-2xl glass border-white/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Mastery Progress</span>
                  <span className="text-[10px] font-bold text-white/80">82% Overall</span>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-[82%] bg-primary" />
                </div>
                <div className="mt-4 flex gap-4">
                  <div className="flex-1 text-center">
                    <p className="text-lg font-bold">12</p>
                    <p className="text-[8px] text-white/40 uppercase">Sessions</p>
                  </div>
                  <div className="w-[1px] bg-white/10" />
                  <div className="flex-1 text-center">
                    <p className="text-lg font-bold">8.5</p>
                    <p className="text-[8px] text-white/40 uppercase">Avg Rating</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 border-t border-white/5 bg-[#0A0A0C] relative">
        <div className="container max-w-7xl mx-auto px-6 relative z-10">
          <div className="mb-16 space-y-2 text-center md:text-left">
            <h2 className="text-4xl font-bold font-headline">The TalentForge Ecosystem</h2>
            <p className="text-white/40">Precision-engineered tools for interview mastery across every vertical.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 p-8 rounded-[32px] bg-white/5 border border-white/10 hover:border-white/20 transition-all group overflow-hidden">
              <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Monitor className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Domain-Specific Mastery</h3>
              <p className="text-white/60 mb-8 max-w-sm">
                Access role-specific questions curated by industry experts from FAANG and top-tier tech firms.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-32 rounded-2xl bg-black border border-white/5 p-4 flex flex-col justify-between group/card overflow-hidden relative transition-colors hover:bg-white/5">
                   <div className="flex justify-between items-start z-10">
                     <div className="p-2 rounded-lg bg-primary/10 text-primary">
                       <Code className="h-4 w-4" />
                     </div>
                     <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Engineering</span>
                   </div>
                   <div className="z-10">
                     <h4 className="text-sm font-bold text-white/90">Quant Engineer</h4>
                     <p className="text-[10px] text-white/40">High-Freq Algorithms & C++</p>
                   </div>
                   <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-primary/5 rounded-full blur-2xl group-hover/card:bg-primary/10 transition-colors" />
                </div>
                <div className="h-32 rounded-2xl bg-black border border-white/5 p-4 flex flex-col justify-between group/card overflow-hidden relative transition-colors hover:bg-white/5">
                   <div className="flex justify-between items-start z-10">
                     <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
                       <Briefcase className="h-4 w-4" />
                     </div>
                     <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Leadership</span>
                   </div>
                   <div className="z-10">
                     <h4 className="text-sm font-bold text-white/90">Technical Product Lead</h4>
                     <p className="text-[10px] text-white/40">Strategic Roadmapping & UX</p>
                   </div>
                   <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-secondary/5 rounded-full blur-2xl group-hover/card:bg-secondary/10 transition-colors" />
                </div>
              </div>
            </div>

            <div className="p-8 rounded-[32px] bg-white/5 border border-white/10 hover:border-white/20 transition-all group flex flex-col">
              <div className="h-12 w-12 rounded-xl bg-secondary/20 flex items-center justify-center mb-6">
                <Activity className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Live Simulation</h3>
              <p className="text-white/60 mb-6 flex-1 text-sm leading-relaxed">
                Experience high-fidelity mock interviews that track your body language, eye contact, and vocal fillers in real-time.
              </p>
              <div className="relative h-48 rounded-2xl bg-black border border-white/5 overflow-hidden flex flex-col items-center justify-center gap-4">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,hsla(233,67%,55%,0.1),transparent_70%)]" />
                <div className="flex items-center gap-2">
                  <div className="h-12 w-12 rounded-full border-2 border-dashed border-secondary/50 flex items-center justify-center animate-spin">
                    <Video className="h-5 w-5 text-secondary" />
                  </div>
                </div>
                <div className="flex flex-col items-center text-center px-4">
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mb-1">Status: Active</span>
                  <p className="text-[9px] text-white/40">Sentiment Analysis Enabled</p>
                </div>
              </div>
            </div>

            <div className="md:col-span-3 p-8 rounded-[32px] bg-white/5 border border-white/10 hover:border-white/20 transition-all group flex flex-col md:flex-row items-center gap-12">
              <div className="flex-1 space-y-6">
                <div className="h-12 w-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                  <Brain className="h-6 w-6 text-yellow-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2">Cognitive Intelligence Feedback</h3>
                  <p className="text-white/60 max-w-md text-sm leading-relaxed">
                    Our proprietary AI analyzes the nuance of your technical explanations, scoring you on structural clarity, depth of knowledge, and answer relevance.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-bold text-white/60 uppercase tracking-wider">Relevance</span>
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-bold text-white/60 uppercase tracking-wider">Structure</span>
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-bold text-white/60 uppercase tracking-wider">Technical Depth</span>
                </div>
              </div>
              <div className="flex gap-4 shrink-0">
                <div className="p-8 rounded-3xl bg-black border border-white/5 text-center min-w-[160px] relative overflow-hidden group/stat">
                  <div className="absolute top-0 right-0 p-2 opacity-10"><Target className="h-12 w-12" /></div>
                  <p className="text-4xl font-bold text-primary mb-1">94%</p>
                  <p className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Confidence Index</p>
                </div>
                <div className="p-8 rounded-3xl bg-black border border-white/5 text-center min-w-[160px] relative overflow-hidden group/stat">
                  <div className="absolute top-0 right-0 p-2 opacity-10"><Zap className="h-12 w-12" /></div>
                  <p className="text-4xl font-bold text-secondary mb-1">8.5</p>
                  <p className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Mastery Level</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-24 bg-black relative">
        <div className="container max-w-7xl mx-auto px-6 relative z-10">
          <div className="mb-20 space-y-2 text-center">
            <h2 className="text-4xl font-bold font-headline">The TalentForge Pipeline</h2>
            <p className="text-white/40">From initial onboarding to consistent high-performance interview delivery.</p>
          </div>

          <div className="relative pt-12">
            <div className="absolute top-12 left-0 right-0 h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full w-3/4 bg-primary transition-all duration-1000 ease-in-out" />
            </div>
            <div className="relative flex justify-between">
              {[
                { label: "BIOMETRIC SYNC", active: true },
                { label: "SKILL GRAPH", active: true },
                { label: "SIMULATION", active: true },
                { label: "OFFER READY", active: false }
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-4">
                  <div className={`h-4 w-4 rounded-full border-4 border-black z-10 ${step.active ? 'bg-primary' : 'bg-white/10'}`} />
                  <span className={`text-[10px] font-bold tracking-widest ${step.active ? 'text-white' : 'text-white/40'}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-3xl aspect-[2/1] bg-primary/20 blur-[120px] rounded-full -z-10" />
        <div className="container max-w-4xl mx-auto px-6">
          <div className="p-16 rounded-[48px] bg-white/5 border border-white/10 text-center space-y-8 backdrop-blur-md">
            <h2 className="text-5xl font-bold font-headline leading-tight">
              Ready to master the <br /> interview process?
            </h2>
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 px-12 text-lg font-bold purple-glow-hover" asChild>
              <Link href="/signup">Join TalentForge Today</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-black">
        <div className="container max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-2 text-center md:text-left">
            <div className="text-xl font-bold font-headline tracking-tighter">TalentForge</div>
            <p className="text-xs text-white/40">© 2024 TalentForge. Engineering Career Excellence.</p>
          </div>
          <div className="flex items-center gap-8">
            <Link href="#" className="text-xs font-medium text-white/40 hover:text-white transition-colors">About</Link>
            <Link href="#" className="text-xs font-medium text-white/40 hover:text-white transition-colors">Terms</Link>
            <Link href="#" className="text-xs font-medium text-white/40 hover:text-white transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
