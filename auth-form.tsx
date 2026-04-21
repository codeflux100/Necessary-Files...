"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { Github, Eye, EyeOff, Loader2 } from "lucide-react";
import { 
  auth, 
  googleProvider, 
  githubProvider 
} from "@/firebase/config";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup,
  updateProfile 
} from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

const authSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type AuthFormProps = {
  mode: "login" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    }
  });

  const onSubmit = async (data: z.infer<typeof authSchema>) => {
    if (!auth || !auth.app) {
      toast({
        title: "Configuration Error",
        description: "Authentication is not initialized. Please refresh the page.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      if (mode === "signup") {
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        await updateProfile(userCredential.user, {
          displayName: `${data.firstName} ${data.lastName}`.trim(),
        });
        toast({ title: "Account created!", description: "Welcome to TalentForge." });
      } else {
        await signInWithEmailAndPassword(auth, data.email, data.password);
        toast({ title: "Welcome back!", description: "You have logged in successfully." });
      }
      router.push("/dashboard");
    } catch (error: any) {
      let message = "An error occurred during authentication.";
      if (error.code === 'auth/email-already-in-use') message = "User already exists.";
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') message = "Wrong email or password.";
      if (error.code === 'auth/invalid-email') message = "Invalid email format.";
      
      toast({
        title: mode === "signup" ? "Sign Up Failed" : "Login Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: any) => {
    if (!auth || !auth.app) return;

    setIsLoading(true);
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Success", description: "Logged in with social account." });
      router.push("/dashboard");
    } catch (error: any) {
      toast({
        title: "Social Login Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 w-full animate-fade-in text-white">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-bold tracking-tight font-headline">
          {mode === "signup" ? "Sign Up Account" : "Login Account"}
        </h1>
        <p className="text-muted-foreground text-sm">
          {mode === "signup" 
            ? "Enter your personal data to create your account." 
            : "Enter your credentials to access your account."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button 
          variant="outline" 
          type="button"
          className="bg-transparent border-white/10 hover:bg-white/5 text-white h-12 rounded-xl flex items-center justify-center gap-2"
          onClick={() => handleSocialLogin(googleProvider)}
          disabled={isLoading}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Google
        </Button>
        <Button 
          variant="outline" 
          type="button"
          className="bg-transparent border-white/10 hover:bg-white/5 text-white h-12 rounded-xl flex items-center justify-center gap-2"
          onClick={() => handleSocialLogin(githubProvider)}
          disabled={isLoading}
        >
          <Github className="h-4 w-4" />
          Github
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-black px-2 text-muted-foreground">Or</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {mode === "signup" && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-sm font-medium text-white/80">First Name</Label>
              <Input
                id="firstName"
                placeholder="eg. John"
                className="bg-white/5 border-white/10 h-12 rounded-xl text-white placeholder:text-white/20 focus:ring-primary focus:border-primary"
                {...register("firstName")}
              />
              {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-sm font-medium text-white/80">Last Name</Label>
              <Input
                id="lastName"
                placeholder="eg. Francisco"
                className="bg-white/5 border-white/10 h-12 rounded-xl text-white placeholder:text-white/20 focus:ring-primary focus:border-primary"
                {...register("lastName")}
              />
              {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-white/80">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="eg. johnfrans@gmail.com"
            className="bg-white/5 border-white/10 h-12 rounded-xl text-white placeholder:text-white/20 focus:ring-primary focus:border-primary"
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-white/80">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="bg-white/5 border-white/10 h-12 rounded-xl text-white placeholder:text-white/20 pr-10 focus:ring-primary focus:border-primary"
              {...register("password")}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          <p className="text-[10px] text-muted-foreground mt-1">Must be at least 6 characters.</p>
        </div>

        <Button
          type="submit"
          className="w-full bg-white hover:bg-white/90 text-black font-bold h-12 rounded-xl transition-all shadow-lg purple-glow-hover"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            mode === "signup" ? "Sign Up" : "Log In"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {mode === "login" ? (
          <>
            Don't have an account?{" "}
            <Button
              variant="link"
              type="button"
              className="p-0 text-white font-bold h-auto hover:underline"
              onClick={() => router.push("/signup")}
            >
              Sign up
            </Button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Button
              variant="link"
              type="button"
              className="p-0 text-white font-bold h-auto hover:underline"
              onClick={() => router.push("/login")}
            >
              Log in
            </Button>
          </>
        )}
      </p>
    </div>
  );
}
