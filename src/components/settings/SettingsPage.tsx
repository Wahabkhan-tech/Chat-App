
"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { User, Bell, Shield, Palette, HelpCircle, Save, Loader2, Monitor, Moon, Sun, Globe, Lock } from 'lucide-react';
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
  
  const [profileData, setProfileData] = useState({
    name: state.currentUser?.name || '',
    department: state.currentUser?.department || '',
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

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    dispatch({ type: 'SET_THEME', payload: theme });
  };

  return (
    <div className="flex-1 bg-background p-8 overflow-y-auto scrollbar-hide">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-headline text-foreground">Workspace Settings</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage your account preferences and workspace experience.</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="bg-card border p-1 rounded-xl h-auto">
            <TabsTrigger value="profile" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <Bell className="h-4 w-4" />
              <span>Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="appearance" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <Palette className="h-4 w-4" />
              <span>Appearance</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">
              <Shield className="h-4 w-4" />
              <span>Security</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <div className="bg-card rounded-2xl border shadow-sm p-6">
              <div className="flex items-center gap-6 mb-8">
                <Avatar name={state.currentUser?.name || ''} src={state.currentUser?.avatar} size="xl" />
                <div>
                  <h3 className="text-lg font-bold">Profile Picture</h3>
                  <p className="text-sm text-muted-foreground mb-4">Upload a photo for your team to recognize you.</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="rounded-lg">Change Photo</Button>
                    <Button variant="ghost" size="sm" className="text-destructive rounded-lg">Remove</Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    value={profileData.name} 
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    className="rounded-xl border-border bg-muted/20" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input value={state.currentUser?.email} disabled className="rounded-xl bg-muted/50 border-none" />
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Input 
                    value={profileData.department} 
                    onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                    className="rounded-xl border-border bg-muted/20" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input 
                    value={profileData.title} 
                    onChange={(e) => setProfileData({...profileData, title: e.target.value})}
                    className="rounded-xl border-border bg-muted/20" 
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <div className="bg-card rounded-2xl border shadow-sm p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Desktop Notifications</h3>
                  <p className="text-xs text-muted-foreground">Receive push notifications for new messages.</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Email Summaries</h3>
                  <p className="text-xs text-muted-foreground">Receive a daily digest of missed messages.</p>
                </div>
                <Switch />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Sound Effects</h3>
                  <p className="text-xs text-muted-foreground">Play a subtle sound for new messages.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-6">
            <div className="bg-card rounded-2xl border shadow-sm p-6">
              <h3 className="text-lg font-bold mb-6">Theme Preference</h3>
              <div className="grid grid-cols-3 gap-4">
                <div 
                  onClick={() => handleThemeChange('light')}
                  className={cn(
                    "p-4 border rounded-2xl flex flex-col items-center gap-3 cursor-pointer transition-all",
                    state.theme === 'light' ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary border-border"
                  )}
                >
                  <Sun className={cn("h-6 w-6", state.theme === 'light' ? "text-primary" : "text-muted-foreground")} />
                  <span className="text-xs font-bold uppercase tracking-wider">Light</span>
                </div>
                <div 
                  onClick={() => handleThemeChange('dark')}
                  className={cn(
                    "p-4 border rounded-2xl flex flex-col items-center gap-3 cursor-pointer transition-all",
                    state.theme === 'dark' ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary border-border"
                  )}
                >
                  <Moon className={cn("h-6 w-6", state.theme === 'dark' ? "text-primary" : "text-muted-foreground")} />
                  <span className="text-xs font-bold uppercase tracking-wider">Dark</span>
                </div>
                <div 
                  onClick={() => handleThemeChange('system')}
                  className={cn(
                    "p-4 border rounded-2xl flex flex-col items-center gap-3 cursor-pointer transition-all",
                    state.theme === 'system' ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary border-border"
                  )}
                >
                  <Monitor className={cn("h-6 w-6", state.theme === 'system' ? "text-primary" : "text-muted-foreground")} />
                  <span className="text-xs font-bold uppercase tracking-wider">System</span>
                </div>
              </div>

              <div className="mt-10 space-y-4">
                <h3 className="text-lg font-bold">Localization</h3>
                <div className="flex items-center justify-between p-4 bg-muted/30 dark:bg-muted/5 rounded-2xl">
                   <div className="flex items-center gap-3">
                     <Globe className="h-5 w-5 text-muted-foreground" />
                     <span className="text-sm font-medium">Workspace Language</span>
                   </div>
                   <Button variant="ghost" size="sm" className="font-bold">English (US)</Button>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <div className="bg-card rounded-2xl border shadow-sm p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Two-Factor Authentication</h3>
                  <p className="text-xs text-muted-foreground">Add an extra layer of security to your account.</p>
                </div>
                <Button variant="outline" size="sm">Enable</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold">Password Management</h3>
                  <p className="text-xs text-muted-foreground">Last changed 3 months ago.</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Lock className="h-3 w-3" />
                  Update
                </Button>
              </div>
            </div>
          </TabsContent>

          <div className="flex justify-end pt-4">
            <Button 
              className="bg-primary hover:bg-primary/90 text-white px-10 py-6 rounded-2xl shadow-lg shadow-primary/20 gap-3"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
              <span className="text-lg font-bold">Save Changes</span>
            </Button>
          </div>
        </Tabs>

        <div className="mt-12 p-6 bg-primary/5 border border-primary/10 rounded-2xl flex items-start gap-4">
          <HelpCircle className="h-6 w-6 text-primary shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-foreground">Need help?</h4>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              If you have questions about organization settings, please contact IT at <span className="font-bold underline">support@mawbytec.com</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
