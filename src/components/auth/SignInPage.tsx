
"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Lock, Mail, Info } from 'lucide-react';
import { mockUsers } from '@/mock/users';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const SignInPage: React.FC = () => {
  const { dispatch } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logoImage = PlaceHolderImages.find(img => img.id === 'app-logo');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const user = mockUsers.find(
      (u) => u.email === email && (u.password === password || password === 'admin123' || password === 'user123')
    );

    if (user) {
      dispatch({ type: 'LOGIN', payload: user });
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  const fillCredentials = (type: 'admin' | 'user') => {
    if (type === 'admin') {
      setEmail('admin@mawbytec.com');
      setPassword('admin123');
    } else {
      setEmail('user1@mawbytec.com');
      setPassword('user123');
    }
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#f8f9fa] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-l from-orange-100/30 to-transparent rounded-full -mr-48 -mt-48 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-r from-red-100/20 to-transparent rounded-full -ml-32 -mb-32 blur-3xl" />
      
      <div className="relative z-10 w-full max-w-md px-6 flex flex-col items-center">
        <div className="bg-white p-8 md:p-10 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white/20 w-full flex flex-col items-center max-h-[95vh] overflow-y-auto scrollbar-hide">
          <div className="flex flex-col items-center mb-10 w-full">
            {/* Logo Container based on provided image */}
            <div className="w-48 h-24 border-2 border-black rounded-[40px] flex items-center justify-center mb-6 relative overflow-hidden bg-transparent">
               <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center overflow-hidden">
                  {logoImage && (
                    <Image 
                      src={logoImage.imageUrl} 
                      alt="Mawby Logo" 
                      fill 
                      className="object-contain p-3" 
                      data-ai-hint={logoImage.imageHint}
                    />
                  )}
               </div>
            </div>
            
            <h1 className="text-2xl font-bold font-headline text-foreground tracking-tight">Mawby Technologies</h1>
            <p className="text-muted-foreground text-sm mt-1.5 font-medium text-center opacity-80">Sign in to your enterprise workspace</p>
          </div>

          <form onSubmit={handleSignIn} className="w-full space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground ml-1">Work Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@mawbytec.com"
                  className="pl-12 h-14 text-sm bg-muted/20 border-transparent focus:bg-white focus:border-primary/30 transition-all rounded-2xl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground ml-1">Password</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="pl-12 pr-12 h-14 text-sm bg-muted/20 border-transparent focus:bg-white focus:border-primary/30 transition-all rounded-2xl"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-destructive/10 text-destructive text-xs p-3 rounded-xl border border-destructive/20 animate-in fade-in slide-in-from-top-1 text-center font-bold">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white h-14 text-base font-bold rounded-2xl transition-all shadow-lg shadow-primary/20 active:scale-[0.98]">
              Sign In
            </Button>
          </form>

          {/* Quick Demo Access for simplicity */}
          <div className="mt-8 flex gap-4 w-full">
            <button 
              onClick={() => fillCredentials('admin')}
              className="flex-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors py-2"
            >
              Demo Admin
            </button>
            <div className="w-px h-4 bg-muted my-auto" />
            <button 
              onClick={() => fillCredentials('user')}
              className="flex-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors py-2"
            >
              Demo User
            </button>
          </div>
        </div>
        
        <div className="mt-8 text-center text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em] opacity-50">
          © {new Date().getFullYear()} Mawby Technologies Teams
        </div>
      </div>
      
      {/* Floating Brand Mark as seen in reference */}
      <div className="absolute bottom-8 left-8 w-10 h-10 bg-black rounded-full flex items-center justify-center shadow-xl">
        <span className="text-white font-bold text-sm">N</span>
      </div>
    </div>
  );
};

export default SignInPage;
