import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Lock, Mail, Activity, Hexagon, User } from "lucide-react";

import { authClient } from "../lib/auth-client";

interface LoginViewProps {
  onLogin: () => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isSignUp && !name)) return;
    
    setIsLoading(true);
    setError("");
    
    if (isSignUp) {
      const { data, error: signUpError } = await authClient.signUp.email({
        email,
        password,
        name,
      });
      
      if (signUpError) {
        setError(signUpError.message || "Failed to create account");
        setIsLoading(false);
      } else {
        setIsLoading(false);
        onLogin();
      }
    } else {
      const { data, error: signInError } = await authClient.signIn.email({
        email,
        password,
      });
      
      if (signInError) {
        setError(signInError.message || "Failed to sign in");
        setIsLoading(false);
      } else {
        setIsLoading(false);
        onLogin();
      }
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Grid Background */}
      <div 
        className="absolute inset-0 z-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(circle at center, black, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black, transparent 80%)'
        }}
      />
      
      {/* Subtle Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-500/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[400px] relative z-10"
      >
        <div className="bg-[#0a0a0a] border border-[#222] rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="mb-8 flex flex-col items-start">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring" }}
              className="mb-6 flex items-center gap-2"
            >
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-lg">
                <Hexagon className="w-6 h-6 text-black fill-black" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Status Book</span>
            </motion.div>
            
            <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
              {isSignUp ? "Create an account" : "Sign in to your account"}
            </h1>
            <p className="text-zinc-500 text-sm">
              {isSignUp ? "Enter your details below to create your account" : "Enter your details below to access the dashboard"}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-[18px] w-[18px] text-zinc-600 group-focus-within:text-white transition-colors" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-3 bg-[#111] border border-[#2a2a2a] rounded-xl text-[15px] text-white placeholder-zinc-600 focus:outline-none focus:border-white focus:bg-[#1a1a1a] transition-all"
                    required={isSignUp}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-[18px] w-[18px] text-zinc-600 group-focus-within:text-white transition-colors" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-[#111] border border-[#2a2a2a] rounded-xl text-[15px] text-white placeholder-zinc-600 focus:outline-none focus:border-white focus:bg-[#1a1a1a] transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Password</label>
                <button type="button" className="text-[13px] text-zinc-400 hover:text-white transition-colors">
                  Forgot?
                </button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px] text-zinc-600 group-focus-within:text-white transition-colors" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-[#111] border border-[#2a2a2a] rounded-xl text-[15px] text-white placeholder-zinc-600 focus:outline-none focus:border-white focus:bg-[#1a1a1a] transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full relative mt-6 flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 text-black py-3.5 rounded-xl font-semibold text-[15px] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <span className="relative z-10 flex items-center gap-2">
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full"
                  />
                ) : (
                  <>
                    Continue
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-[#222] text-center text-sm text-zinc-400">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-white hover:underline underline-offset-2 transition-all font-medium"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
            <div className="mt-4 text-xs text-zinc-600">
              By continuing, you agree to our <a href="#" className="text-zinc-400 hover:text-white underline underline-offset-2">Terms</a> and <a href="#" className="text-zinc-400 hover:text-white underline underline-offset-2">Privacy</a>.
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
