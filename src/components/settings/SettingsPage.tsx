
"use client";

import React, { useState, useRef } from 'react';
import { useAppContext } from '@/context/AppContext';
import { User, Bell, Shield, Palette, HelpCircle, Save, Loader2, Monitor, Moon, Sun, Globe, Lock, Camera, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import Avatar from '../ui/Avatar';
import { cn } from '@/lib/utils';

const SettingsPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [profileData, setProfileData] = useState({
    name: state.currentUser?.name || '',
    department: state.currentUser?.department || '',
    avatar: state.currentUser?.avatar || null as string | null,
    title: 'Senior Engineer',
  });

  const handleSave = () => {
    setIsSaving(true);
    
    // Simulate API call
    setTimeout(() => {
      if (state.currentUser) {
        dispatch({
          type: 'UPDATE_USER',
          payload: {
            ...state.currentUser,
            name: profileData.name,
            department: profileData.department,
            avatar: profileData.avatar as string,
          }
        });
      }
      
      setIsSaving(false);
      toast({
        title: "Settings Saved",
        description: "Your workspace preferences have been updated successfully.",
      });
    }, 1200);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({ ...profileData, avatar: reader.result as string });
        toast({
          title: "Photo Previewed",
          description: "Click 'Save Changes' to update your profile picture.",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setProfileData({ ...profileData, avatar: null });
    toast({
      title: "Photo Removed",
      description: "Your profile will now show your initials.",
    });
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    dispatch({ type: 'SET_THEME', payload: theme });
  };

  return (
    <div className="flex-1 bg-background p-8 overflow-y-auto scrollbar-hide animate-in fade-in duration-500">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-headline text-foreground tracking-tight">Workspace Settings</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Manage your account preferences and workspace experience.</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="bg-card border p-1 rounded-xl h-auto">
            <TabsTrigger value="profile" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all font-bold text-xs uppercase tracking-widest">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all font-bold text-xs uppercase tracking-widest">
              <Bell className="h-4 w-4" />
              <span>Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="appearance" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all font-bold text-xs uppercase tracking-widest">
              <Palette className="h-4 w-4" />
              <span>Appearance</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all font-bold text-xs uppercase tracking-widest">
              <Shield className="h-4 w-4" />
              <span>Security</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-card rounded-2xl border border-border shadow-sm p-8">
              <div className="flex items-center gap-8 mb-10">
                <div className="relative group">
                  <Avatar name={profileData.name} src={profileData.avatar} size="xl" />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-2 border-white/20"
                  >
                    <Camera className="h-8 w-8 text-white" />
                  </button>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-xl font-bold font-headline">Profile Picture</h3>
                  <p className="text-sm text-muted-foreground mb-6 font-medium leading-relaxed">Upload a clear photo to help your team members recognize you in conversations and meetings.</p>
                  <div className="flex gap-3">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handlePhotoChange} 
                    />
                    <Button variant="outline" size="sm" className="rounded-xl h-10 px-6 font-bold border-border hover:bg-primary/5 hover:text-primary transition-all gap-2" onClick={() => fileInputRef.current?.click()}>
                      <Camera className="h-4 w-4" />
                      Change Photo
                    </Button>
                    {profileData.avatar && (
                      <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 rounded-xl h-10 px-6 font-bold transition-all gap-2" onClick={handleRemovePhoto}>
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <Separator className="mb-8" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                  <Input 
                    value={profileData.name} 
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    className="rounded-xl border-border bg-muted/20 h-12 text-sm font-medium focus:bg-white transition-all" 
                  />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Email Address (Managed by Admin)</Label>
                  <Input value={state.currentUser?.email} disabled className="rounded-xl bg-muted/50 border-none h-12 text-sm font-medium opacity-60" />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Department</Label>
                  <Input 
                    value={profileData.department} 
                    onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                    className="rounded-xl border-border bg-muted/20 h-12 text-sm font-medium focus:bg-white transition-all" 
                  />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Professional Title</Label>
                  <Input 
                    value={profileData.title} 
                    onChange={(e) => setProfileData({...profileData, title: e.target.value})}
                    className="rounded-xl border-border bg-muted/20 h-12 text-sm font-medium focus:bg-white transition-all" 
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-card rounded-2xl border border-border shadow-sm p-8 space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Desktop Notifications</h3>
                  <p className="text-xs text-muted-foreground font-medium">Receive push notifications for new messages and mentions when the app is in the background.</p>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-primary" />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Email Summaries</h3>
                  <p className="text-xs text-muted-foreground font-medium">Receive a daily digest of missed activity and important workspace announcements.</p>
                </div>
                <Switch className="data-[state=checked]:bg-primary" />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Sound Effects</h3>
                  <p className="text-xs text-muted-foreground font-medium">Play a subtle alert sound for incoming messages and system events.</p>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-primary" />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-card rounded-2xl border border-border shadow-sm p-8">
              <h3 className="text-lg font-bold mb-8 font-headline">Theme Preference</h3>
              <div className="grid grid-cols-3 gap-6">
                <div 
                  onClick={() => handleThemeChange('light')}
                  className={cn(
                    "p-6 border-2 rounded-2xl flex flex-col items-center gap-4 cursor-pointer transition-all",
                    state.theme === 'light' ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-lg" : "hover:border-primary/40 border-border bg-muted/20"
                  )}
                >
                  <Sun className={cn("h-8 w-8", state.theme === 'light' ? "text-primary" : "text-muted-foreground")} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Light Mode</span>
                </div>
                <div 
                  onClick={() => handleThemeChange('dark')}
                  className={cn(
                    "p-6 border-2 rounded-2xl flex flex-col items-center gap-4 cursor-pointer transition-all",
                    state.theme === 'dark' ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-lg" : "hover:border-primary/40 border-border bg-muted/20"
                  )}
                >
                  <Moon className={cn("h-8 w-8", state.theme === 'dark' ? "text-primary" : "text-muted-foreground")} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Dark Mode</span>
                </div>
                <div 
                  onClick={() => handleThemeChange('system')}
                  className={cn(
                    "p-6 border-2 rounded-2xl flex flex-col items-center gap-4 cursor-pointer transition-all",
                    state.theme === 'system' ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-lg" : "hover:border-primary/40 border-border bg-muted/20"
                  )}
                >
                  <Monitor className={cn("h-8 w-8", state.theme === 'system' ? "text-primary" : "text-muted-foreground")} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">System</span>
                </div>
              </div>

              <div className="mt-12 space-y-4">
                <h3 className="text-lg font-bold font-headline">Localization</h3>
                <div className="flex items-center justify-between p-5 bg-muted/30 dark:bg-muted/5 rounded-2xl border border-border/50">
                   <div className="flex items-center gap-4">
                     <div className="p-2 bg-card rounded-lg border shadow-sm">
                       <Globe className="h-5 w-5 text-muted-foreground" />
                     </div>
                     <span className="text-sm font-bold">Workspace Language</span>
                   </div>
                   <Button variant="ghost" size="sm" className="font-bold text-primary hover:bg-primary/5 rounded-lg h-9 px-4">English (US)</Button>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="security" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-card rounded-2xl border border-border shadow-sm p-8 space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Two-Factor Authentication</h3>
                  <p className="text-xs text-muted-foreground font-medium">Add an extra layer of protection to your account with a secondary verification method.</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-xl h-10 px-6 font-bold border-border">Enable</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Active Sessions</h3>
                  <p className="text-xs text-muted-foreground font-medium">Review and manage devices currently logged into your workspace.</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-xl h-10 px-6 font-bold border-border">Review</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Password Management</h3>
                  <p className="text-xs text-muted-foreground font-medium">Your password was last changed 3 months ago. We recommend updating it every 6 months.</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2 rounded-xl h-10 px-6 font-bold border-border transition-all hover:bg-primary/5 hover:text-primary">
                  <Lock className="h-3 w-3" />
                  Update Password
                </Button>
              </div>
            </div>
          </TabsContent>

          <div className="flex justify-end pt-8">
            <Button 
              className="bg-primary hover:bg-primary/90 text-white px-10 h-16 rounded-2xl shadow-xl shadow-primary/20 gap-3 transition-all hover:scale-105 active:scale-95"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="h-6 w-6 animate-spin" /> : <Save className="h-6 w-6" />}
              <span className="text-xl font-bold">Save Changes</span>
            </Button>
          </div>
        </Tabs>

        <div className="mt-16 p-8 bg-primary/5 border border-primary/10 rounded-3xl flex items-start gap-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-primary/10 relative z-10">
            <HelpCircle className="h-8 w-8 text-primary" />
          </div>
          <div className="relative z-10">
            <h4 className="text-base font-bold text-foreground font-headline">Need assistance?</h4>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed font-medium">
              If you have questions about organization-wide settings or security policies, please contact the IT Helpdesk at <span className="text-primary font-bold underline cursor-pointer">support@mawbytec.com</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
