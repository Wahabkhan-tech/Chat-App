
"use client";

import React, { useState } from 'react';
import { useAppContext, ActiveConversation } from '@/context/AppContext';
import { Search, Plus, Settings, Shield, LogOut, FileText, MessageSquare } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AppView } from '@/context/AppContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface SidebarProps {
  onViewChange: (view: AppView) => void;
  onCreateGroup: () => void;
  activeView: AppView;
}

const Sidebar: React.FC<SidebarProps> = ({ onViewChange, onCreateGroup, activeView }) => {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState<'dm' | 'groups'>('dm');
  const [sidebarSearch, setSidebarSearch] = useState('');

  const logoImage = PlaceHolderImages.find(img => img.id === 'app-logo');

  const filteredUsers = state.users.filter(u => 
    u.id !== state.currentUser?.id && 
    (u.name.toLowerCase().includes(sidebarSearch.toLowerCase()) || 
     u.email.toLowerCase().includes(sidebarSearch.toLowerCase()))
  );

  const filteredGroups = state.groups.filter(g => 
    g.members.includes(state.currentUser?.id || '') &&
    g.name.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  const handleSelectConversation = (conv: ActiveConversation) => {
    dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: conv });
    onViewChange('chat');
  };

  const getMentionCount = (groupId: string) => {
    return state.notifications.filter(n => n.type === 'mention' && n.conversationId === groupId && !n.read).length;
  };

  return (
    <div className="w-[280px] bg-card text-card-foreground border-r border-border h-full flex flex-col shrink-0 transition-all duration-300 shadow-sm relative z-20">
      {/* Header */}
      <div className="p-5 border-b border-border bg-card/50">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-lg relative overflow-hidden shrink-0 border border-white/10 ring-2 ring-primary/10">
            {logoImage && (
              <Image 
                src={logoImage.imageUrl} 
                alt="Logo" 
                fill 
                className="object-contain p-2"
                data-ai-hint={logoImage.imageHint}
              />
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm font-headline truncate tracking-tight text-foreground">Mawby Teams</span>
            {state.currentUser?.role === 'admin' && (
              <Badge variant="default" className="w-fit text-[9px] h-3.5 bg-primary px-1 font-bold rounded-sm mt-0.5">ADMIN</Badge>
            )}
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <input
            type="text"
            placeholder="Quick search..."
            className="w-full pl-9 pr-3 py-2.5 bg-muted/40 border border-transparent rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all dark:bg-muted/10"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Main Navigation */}
      <div className="p-3 border-b border-border space-y-1">
        <button
          onClick={() => onViewChange('chat')}
          className={cn(
            'w-full flex items-center gap-3 p-2.5 rounded-xl transition-all font-medium',
            activeView === 'chat' ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground'
          )}
        >
          <MessageSquare className="h-4 w-4" />
          <span className="text-sm">Workspace Chat</span>
        </button>
        <button
          onClick={() => onViewChange('files')}
          className={cn(
            'w-full flex items-center gap-3 p-2.5 rounded-xl transition-all font-medium',
            activeView === 'files' ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground'
          )}
        >
          <FileText className="h-4 w-4" />
          <span className="text-sm">Shared Content</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-muted/10">
        <button
          onClick={() => setActiveTab('dm')}
          className={cn(
            'flex-1 py-3 text-[10px] font-bold tracking-widest transition-all relative',
            activeTab === 'dm' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          )}
        >
          DIRECT MESSAGES
          {activeTab === 'dm' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
        </button>
        <button
          onClick={() => setActiveTab('groups')}
          className={cn(
            'flex-1 py-3 text-[10px] font-bold tracking-widest transition-all relative',
            activeTab === 'groups' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          )}
        >
          GROUPS
          {activeTab === 'groups' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
        </button>
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-hide bg-card/30">
        {activeTab === 'dm' ? (
          filteredUsers.length > 0 ? (
            filteredUsers.map(user => (
              <button
                key={user.id}
                onClick={() => handleSelectConversation({
                  type: 'dm',
                  id: [state.currentUser?.id, user.id].sort().join('_'),
                  name: user.name,
                  avatar: user.avatar
                })}
                className={cn(
                  'w-full flex items-center gap-3 p-2.5 rounded-xl transition-all group border border-transparent',
                  state.activeConversation?.id === [state.currentUser?.id, user.id].sort().join('_') 
                    ? 'bg-primary/5 text-primary border-primary/10' 
                    : 'hover:bg-muted text-muted-foreground'
                )}
              >
                <Avatar name={user.name} src={user.avatar} size="md" status={user.status} showStatus />
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{user.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate uppercase tracking-tighter font-semibold">{user.department}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-8 opacity-40">
              <Search className="h-8 w-8 mx-auto mb-2" />
              <p className="text-xs font-bold uppercase tracking-widest">No results</p>
            </div>
          )
        ) : (
          <>
            {filteredGroups.map(group => {
              const mCount = getMentionCount(group.id);
              return (
                <button
                  key={group.id}
                  onClick={() => handleSelectConversation({
                    type: 'group',
                    id: group.id,
                    name: group.name,
                    avatar: group.avatar
                  })}
                  className={cn(
                    'w-full flex items-center gap-3 p-2.5 rounded-xl transition-all group border border-transparent relative',
                    state.activeConversation?.id === group.id 
                      ? 'bg-primary/5 text-primary border-primary/10' 
                      : 'hover:bg-muted text-muted-foreground'
                  )}
                >
                  <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 shadow-sm overflow-hidden group-hover:scale-105 transition-transform">
                    <span className="text-white font-bold">{group.name[0]}</span>
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{group.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate font-bold uppercase tracking-widest">{group.members.length} members</p>
                  </div>
                  {mCount > 0 && (
                    <Badge className="absolute right-3 top-1/2 -translate-y-1/2 bg-secondary text-white h-5 px-1.5 font-bold animate-pulse">
                      @{mCount}
                    </Badge>
                  )}
                </button>
              );
            })}
            <Button 
              variant="outline" 
              className="w-full mt-3 border-dashed border-primary/40 text-primary hover:bg-primary/5 h-11 gap-2 font-bold rounded-xl"
              onClick={onCreateGroup}
            >
              <Plus className="h-4 w-4" />
              <span>Create Group</span>
            </Button>
          </>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="p-4 border-t border-border space-y-2 bg-muted/10">
        {state.currentUser?.role === 'admin' && (
          <button
            onClick={() => onViewChange('admin')}
            className={cn(
              'w-full flex items-center gap-3 p-2.5 rounded-xl transition-all shadow-sm',
              activeView === 'admin' ? 'bg-primary text-white font-bold' : 'bg-card border border-border hover:bg-muted text-muted-foreground'
            )}
          >
            <Shield className="h-4 w-4" />
            <span className="text-sm">Admin Control</span>
          </button>
        )}
        
        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-card border border-border shadow-sm ring-1 ring-black/5">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={state.currentUser?.name || ''} src={state.currentUser?.avatar} size="sm" status="online" showStatus />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate text-foreground">{state.currentUser?.name}</p>
              <p className="text-[9px] text-green-600 font-bold uppercase tracking-widest">Active Now</p>
            </div>
          </div>
          <div className="flex gap-1 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  onClick={() => onViewChange('settings')}
                  className={cn("p-2 rounded-lg transition-all", activeView === 'settings' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted')}
                >
                  <Settings className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">Preferences</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  onClick={() => dispatch({ type: 'LOGOUT' })}
                  className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-lg text-muted-foreground transition-all"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">Sign Out</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
