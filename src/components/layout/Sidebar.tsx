
"use client";

import React, { useState } from 'react';
import { useAppContext, ActiveConversation } from '@/context/AppContext';
import { Search, Plus, Settings, Shield, LogOut, FileText, MessageSquare } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AppView } from './AppShell';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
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

  return (
    <TooltipProvider delayDuration={300}>
      <div className="w-[280px] bg-card text-card-foreground border-r border-border h-full flex flex-col shrink-0 transition-colors duration-300">
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 relative overflow-hidden shrink-0">
              {logoImage && (
                <Image 
                  src={logoImage.imageUrl} 
                  alt="M" 
                  fill 
                  className="object-cover"
                  data-ai-hint={logoImage.imageHint}
                />
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm font-headline truncate">Mawby Teams</span>
              {state.currentUser?.role === 'admin' && (
                <Badge variant="default" className="w-fit text-[10px] h-4 bg-primary px-1">ADMIN</Badge>
              )}
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-9 pr-3 py-2 bg-muted/50 border-none rounded-lg text-sm focus:ring-1 focus:ring-primary outline-none transition-all dark:bg-muted/20"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Main Navigation */}
        <div className="p-2 border-b space-y-1">
          <button
            onClick={() => onViewChange('chat')}
            className={cn(
              'w-full flex items-center gap-3 p-2 rounded-lg transition-all',
              activeView === 'chat' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground'
            )}
          >
            <MessageSquare className="h-4 w-4" />
            <span className="text-sm">Messages</span>
          </button>
          <button
            onClick={() => onViewChange('files')}
            className={cn(
              'w-full flex items-center gap-3 p-2 rounded-lg transition-all',
              activeView === 'files' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground'
            )}
          >
            <FileText className="h-4 w-4" />
            <span className="text-sm">Shared Files</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-muted/20">
          <button
            onClick={() => setActiveTab('dm')}
            className={cn(
              'flex-1 py-3 text-[10px] font-bold tracking-wider transition-all relative',
              activeTab === 'dm' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            DIRECT MESSAGES
            {activeTab === 'dm' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
          </button>
          <button
            onClick={() => setActiveTab('groups')}
            className={cn(
              'flex-1 py-3 text-[10px] font-bold tracking-wider transition-all relative',
              activeTab === 'groups' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            GROUPS
            {activeTab === 'groups' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
          </button>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-hide">
          {activeTab === 'dm' ? (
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
                  'w-full flex items-center gap-3 p-2 rounded-lg transition-all group',
                  state.activeConversation?.id === [state.currentUser?.id, user.id].sort().join('_') 
                    ? 'bg-primary/5 text-primary border border-primary/10' 
                    : 'hover:bg-muted border border-transparent'
                )}
              >
                <Avatar name={user.name} src={user.avatar} size="md" status={user.status} showStatus />
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-semibold truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.department}</p>
                </div>
              </button>
            ))
          ) : (
            <>
              {filteredGroups.map(group => (
                <button
                  key={group.id}
                  onClick={() => handleSelectConversation({
                    type: 'group',
                    id: group.id,
                    name: group.name,
                    avatar: group.avatar
                  })}
                  className={cn(
                    'w-full flex items-center gap-3 p-2 rounded-lg transition-all group',
                    state.activeConversation?.id === group.id 
                      ? 'bg-primary/5 text-primary border border-primary/10' 
                      : 'hover:bg-muted border border-transparent'
                  )}
                >
                  <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                    <span className="text-white font-bold">{group.name[0]}</span>
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-semibold truncate">{group.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{group.members.length} members</p>
                  </div>
                </button>
              ))}
              <Button 
                variant="outline" 
                className="w-full mt-2 border-dashed border-primary text-primary hover:bg-primary/5 h-10 gap-2 font-bold"
                onClick={onCreateGroup}
              >
                <Plus className="h-4 w-4" />
                <span>Create Group</span>
              </Button>
            </>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t space-y-2 bg-muted/10">
          {state.currentUser?.role === 'admin' && (
            <button
              onClick={() => onViewChange('admin')}
              className={cn(
                'w-full flex items-center gap-3 p-2 rounded-lg transition-all',
                activeView === 'admin' ? 'bg-primary text-white shadow-md' : 'hover:bg-muted text-muted-foreground'
              )}
            >
              <Shield className="h-4 w-4" />
              <span className="text-sm font-medium">Admin Panel</span>
            </button>
          )}
          
          <div className="flex items-center justify-between p-2 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center gap-2">
              <Avatar name={state.currentUser?.name || ''} src={state.currentUser?.avatar} size="sm" status="online" showStatus />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate max-w-[100px]">{state.currentUser?.name}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Available</p>
              </div>
            </div>
            <div className="flex gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => onViewChange('settings')}
                    className={cn("p-1.5 rounded-lg transition-all", activeView === 'settings' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted')}
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Settings</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => dispatch({ type: 'LOGOUT' })}
                    className="p-1.5 hover:bg-destructive/10 hover:text-destructive rounded-lg text-muted-foreground transition-all"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Sign Out</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default Sidebar;
