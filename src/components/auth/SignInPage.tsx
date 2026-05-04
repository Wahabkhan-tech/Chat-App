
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
    <div className="h-screen w-full flex items-center justify-center bg-[#f9fafb] relative overflow-hidden">
      {/* Radial Gradient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(252,105,43,0.1)_0%,transparent_70%)]" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_center,rgba(254,80,106,0.05)_0%,transparent_70%)]" />
      
      <div className="relative z-10 w-full max-w-md px-6 flex flex-col items-center">
        <div className="bg-white p-8 md:p-10 rounded-2xl shadow-xl border border-border w-full max-h-[95vh] overflow-y-auto scrollbar-hide">
          <div className="flex flex-col items-center mb-6">
            <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-black/20 relative overflow-hidden border-2 border-primary/20">
              {logoImage && (
                <Image 
                  src={logoImage.imageUrl} 
                  alt="Mawby Logo" 
                  fill 
                  className="object-contain p-2" 
                  data-ai-hint={logoImage.imageHint}
                />
              )}
            </div>
            <h1 className="text-xl font-bold font-headline text-foreground">Mawby Technologies</h1>
            <p className="text-muted-foreground text-xs mt-1 text-center font-medium">Sign in to your enterprise workspace</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Work Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@mawbytec.com"
                  className="pl-10 h-11 text-sm border-muted focus-visible:ring-primary/20"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" title="Demo: admin123 or user123" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="pl-10 pr-10 h-11 text-sm border-muted focus-visible:ring-primary/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-500 text-[11px] p-3 rounded-lg border border-red-100 animate-in fade-in slide-in-from-top-1 text-center font-medium">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white h-11 font-bold rounded-xl transition-all shadow-md shadow-primary/20">
              Sign In
            </Button>
          </form>

          {/* Demo Credentials Hint */}
          <div className="mt-6 p-4 bg-muted/30 rounded-xl border border-dashed border-border">
            <div className="flex items-center gap-2 mb-2 text-primary">
              <Info className="h-3 w-3" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Demo Access</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => fillCredentials('admin')}
                className="text-[10px] text-left p-2 bg-white rounded-lg border hover:border-primary transition-colors shadow-sm group"
              >
                <p className="font-bold group-hover:text-primary transition-colors">Admin</p>
                <p className="text-muted-foreground truncate">admin@mawbytec.com</p>
              </button>
              <button 
                onClick={() => fillCredentials('user')}
                className="text-[10px] text-left p-2 bg-white rounded-lg border hover:border-primary transition-colors shadow-sm group"
              >
                <p className="font-bold group-hover:text-primary transition-colors">Member</p>
                <p className="text-muted-foreground truncate">user1@mawbytec.com</p>
              </button>
            </div>
          </div>
        </div>
        
        <div className="mt-4 text-center text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
          © {new Date().getFullYear()} Mawby Technologies Teams
        </div>
      </div>
    </div>
  );
};

export default SignInPage;
