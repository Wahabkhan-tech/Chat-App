
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext, ActiveConversation } from '@/context/AppContext';
import { Search, Plus, Settings, Shield, LogOut, FileText, MessageSquare, Pin, BellOff, Trash2, Archive, Ban } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AppView } from '@/context/AppContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const ContextMenu: React.FC<{ 
  x: number; 
  y: number; 
  onClose: () => void; 
  type: 'dm' | 'group';
  convId: string;
}> = ({ x, y, onClose, type, convId }) => {
  const { state, dispatch } = useAppContext();
  const meta = state.conversationMeta[convId] || { muted: false, pinned: false };

  useEffect(() => {
    const handleGlobalClick = () => onClose();
    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, [onClose]);

  const menuItems = [
    { label: meta.pinned ? 'Unpin' : 'Pin', icon: Pin, onClick: () => dispatch({ type: meta.pinned ? 'UNPIN_CONVERSATION' : 'PIN_CONVERSATION', payload: convId }) },
    { label: meta.muted ? 'Unmute' : 'Mute', icon: BellOff, onClick: () => dispatch({ type: meta.muted ? 'UNMUTE_CONVERSATION' : 'UNMUTE_CONVERSATION', payload: convId }) },
    { label: 'View Files', icon: FileText, onClick: () => { dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: state.activeConversation }); dispatch({ type: 'SET_RIGHT_PANEL_TAB', payload: 'files' }); dispatch({ type: 'TOGGLE_RIGHT_PANEL', payload: true }); } },
    { label: type === 'dm' ? 'Delete Chat' : 'Hide for Me', icon: Trash2, onClick: () => dispatch({ type: 'ADD_TOAST', payload: { message: 'Action simulated', type: 'info' } }) },
    { label: type === 'dm' ? 'Block User' : 'Archive Group', icon: Ban, onClick: () => dispatch({ type: 'ADD_TOAST', payload: { message: 'Action simulated', type: 'info' } }) },
  ];

  return (
    <div 
      className="fixed z-[var(--z-modal)] bg-card border rounded-xl shadow-2xl py-1.5 min-w-[180px] animate-in zoom-in-95 duration-150"
      style={{ left: x, top: y }}
      onClick={e => e.stopPropagation()}
    >
      {menuItems.map((item, idx) => (
        <button key={idx} onClick={() => { item.onClick(); onClose(); }} className="w-full px-3 py-2 text-left text-xs font-medium hover:bg-muted flex items-center gap-3 transition-colors">
          <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
          {item.label}
        </button>
      ))}
    </div>
  );
};

const Sidebar: React.FC<{ onViewChange: (view: AppView) => void; onCreateGroup: () => void; activeView: AppView }> = ({ onViewChange, onCreateGroup, activeView }) => {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState<'dm' | 'groups'>('dm');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [ctxMenu, setCtxMenu] = useState<{ x: number, y: number, id: string, type: 'dm' | 'group' } | null>(null);

  const logoImage = PlaceHolderImages.find(img => img.id === 'app-logo');

  const filteredUsers = useMemo(() => {
    return state.users
      .filter(u => u.id !== state.currentUser?.id && u.name.toLowerCase().includes(sidebarSearch.toLowerCase()))
      .sort((a, b) => {
        const aMeta = state.conversationMeta[[state.currentUser?.id, a.id].sort().join('_')]?.pinned;
        const bMeta = state.conversationMeta[[state.currentUser?.id, b.id].sort().join('_')]?.pinned;
        if (aMeta && !bMeta) return -1;
        if (!aMeta && bMeta) return 1;
        return 0;
      });
  }, [state.users, state.currentUser, sidebarSearch, state.conversationMeta]);

  const filteredGroups = useMemo(() => {
    return state.groups
      .filter(g => g.members.includes(state.currentUser?.id || '') && g.name.toLowerCase().includes(sidebarSearch.toLowerCase()))
      .sort((a, b) => {
        const aMeta = state.conversationMeta[a.id]?.pinned;
        const bMeta = state.conversationMeta[b.id]?.pinned;
        if (aMeta && !bMeta) return -1;
        if (!aMeta && bMeta) return 1;
        return 0;
      });
  }, [state.groups, state.currentUser, sidebarSearch, state.conversationMeta]);

  const handleContextMenu = (e: React.MouseEvent, id: string, type: 'dm' | 'group') => {
    e.preventDefault();
    setCtxMenu({ x: e.clientX, y: e.clientY, id, type });
  };

  return (
    <div className="w-[280px] bg-card text-card-foreground border-r border-border h-full flex flex-col shrink-0 relative z-20 shadow-xl overflow-hidden">
      <div className="p-5 border-b border-border bg-card/50">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-2xl relative overflow-hidden shrink-0 border border-white/10 ring-2 ring-primary/20">
            {logoImage && <Image src={logoImage.imageUrl} alt="Logo" fill className="object-contain p-2" data-ai-hint={logoImage.imageHint} />}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm font-headline truncate tracking-tight">Mawby Teams</span>
            {state.currentUser?.role === 'admin' && <Badge variant="default" className="w-fit text-[9px] h-3.5 bg-primary px-1 font-bold rounded-sm mt-0.5">WORKSPACE ADMIN</Badge>}
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <input type="text" placeholder="Jump to..." className="w-full pl-9 pr-3 py-2.5 bg-muted/40 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium" value={sidebarSearch} onChange={e => setSidebarSearch(e.target.value)} />
        </div>
      </div>

      <div className="p-3 border-b border-border space-y-1 bg-muted/5">
        <button onClick={() => onViewChange('chat')} className={cn('w-full flex items-center gap-3 p-2.5 rounded-xl transition-all font-bold', activeView === 'chat' ? 'bg-primary/10 text-primary shadow-sm' : 'hover:bg-muted text-muted-foreground')}>
          <MessageSquare className="h-4 w-4" />
          <span className="text-[13px] uppercase tracking-wider">Workspace Chat</span>
        </button>
        <button onClick={() => onViewChange('files')} className={cn('w-full flex items-center gap-3 p-2.5 rounded-xl transition-all font-bold', activeView === 'files' ? 'bg-primary/10 text-primary shadow-sm' : 'hover:bg-muted text-muted-foreground')}>
          <FileText className="h-4 w-4" />
          <span className="text-[13px] uppercase tracking-wider">Shared Assets</span>
        </button>
      </div>

      <div className="flex border-b border-border bg-muted/20">
        <button onClick={() => setActiveTab('dm')} className={cn('flex-1 py-3 text-[10px] font-bold tracking-[0.15em] transition-all relative', activeTab === 'dm' ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}>DIRECT MESSAGES {activeTab === 'dm' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}</button>
        <button onClick={() => setActiveTab('groups')} className={cn('flex-1 py-3 text-[10px] font-bold tracking-[0.15em] transition-all relative', activeTab === 'groups' ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}>WORK GROUPS {activeTab === 'groups' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}</button>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1 scrollbar-hide bg-card/30">
        {activeTab === 'dm' ? filteredUsers.map(user => {
          const convId = [state.currentUser?.id, user.id].sort().join('_');
          const meta = state.conversationMeta[convId] || { pinned: false, muted: false, unreadCount: 0 };
          return (
            <button
              key={user.id}
              onContextMenu={e => handleContextMenu(e, convId, 'dm')}
              onClick={() => dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: { type: 'dm', id: convId, name: user.name, avatar: user.avatar } })}
              className={cn('w-full flex items-center gap-3 p-2.5 rounded-xl transition-all group border border-transparent relative', state.activeConversation?.id === convId ? 'bg-primary/5 text-primary border-primary/10' : 'hover:bg-muted text-muted-foreground')}
            >
              <Avatar name={user.name} src={user.avatar} size="md" status={user.status} showStatus />
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{user.name}</p>
                  {meta.pinned && <Pin className="h-2.5 w-2.5 text-primary" />}
                </div>
                <p className="text-[10px] text-muted-foreground truncate font-bold uppercase tracking-tighter">{user.department}</p>
              </div>
              {meta.unreadCount > 0 && !meta.muted && <Badge className="h-5 px-1.5 bg-secondary text-white font-bold rounded-lg">{meta.unreadCount}</Badge>}
              {meta.muted && <BellOff className="h-3 w-3 opacity-40" />}
            </button>
          );
        }) : (
          <>
            {filteredGroups.map(group => {
              const meta = state.conversationMeta[group.id] || { pinned: false, muted: false, unreadCount: 0, hasMention: false };
              return (
                <button
                  key={group.id}
                  onContextMenu={e => handleContextMenu(e, group.id, 'group')}
                  onClick={() => dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: { type: 'group', id: group.id, name: group.name, avatar: group.avatar } })}
                  className={cn('w-full flex items-center gap-3 p-2.5 rounded-xl transition-all group border border-transparent relative', state.activeConversation?.id === group.id ? 'bg-primary/5 text-primary border-primary/10' : 'hover:bg-muted text-muted-foreground')}
                >
                  <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 shadow-sm font-bold text-white group-hover:scale-105 transition-transform">{group.name[0]}</div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{group.name}</p>
                      {meta.pinned && <Pin className="h-2.5 w-2.5 text-primary" />}
                    </div>
                    <p className="text-[10px] text-muted-foreground truncate font-bold uppercase tracking-tighter">{group.members.length} members</p>
                  </div>
                  {meta.hasMention ? <Badge className="h-5 px-1.5 bg-secondary text-white font-bold rounded-lg animate-pulse">@</Badge> : meta.unreadCount > 0 && !meta.muted && <Badge className="h-5 px-1.5 bg-muted-foreground text-white font-bold rounded-lg">{meta.unreadCount}</Badge>}
                  {meta.muted && <BellOff className="h-3 w-3 opacity-40" />}
                </button>
              );
            })}
            <Button variant="outline" className="w-full mt-3 border-dashed border-primary/30 text-primary hover:bg-primary/5 h-11 gap-2 font-bold rounded-xl" onClick={onCreateGroup}><Plus className="h-4 w-4" /> Create New Group</Button>
          </>
        )}
      </div>

      <div className="p-4 border-t border-border space-y-2 bg-muted/10">
        {state.currentUser?.role === 'admin' && <button onClick={() => onViewChange('admin')} className={cn('w-full flex items-center gap-3 p-2.5 rounded-xl transition-all shadow-md font-bold', activeView === 'admin' ? 'bg-primary text-white' : 'bg-card border border-border hover:bg-muted text-muted-foreground')}><Shield className="h-4 w-4" /><span className="text-[13px] uppercase tracking-wider">Admin Control</span></button>}
        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-card border border-border shadow-xl ring-1 ring-black/5">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={state.currentUser?.name || ''} src={state.currentUser?.avatar} size="sm" status="online" showStatus />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{state.currentUser?.name}</p>
              <p className="text-[9px] text-green-600 font-bold uppercase tracking-widest">Active Now</p>
            </div>
          </div>
          <div className="flex gap-1 shrink-0">
            <Tooltip><TooltipTrigger asChild><button onClick={() => onViewChange('settings')} className={cn("p-2 rounded-lg transition-all", activeView === 'settings' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted')}><Settings className="h-4 w-4" /></button></TooltipTrigger><TooltipContent side="top">Preferences</TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild><button onClick={() => dispatch({ type: 'LOGOUT' })} className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-lg text-muted-foreground transition-all"><LogOut className="h-4 w-4" /></button></TooltipTrigger><TooltipContent side="top">Sign Out</TooltipContent></Tooltip>
          </div>
        </div>
      </div>

      {ctxMenu && <ContextMenu x={ctxMenu.x} y={ctxMenu.y} convId={ctxMenu.id} type={ctxMenu.type} onClose={() => setCtxMenu(null)} />}
    </div>
  );
};

export default Sidebar;
