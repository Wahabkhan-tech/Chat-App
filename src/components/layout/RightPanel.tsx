
"use client";

import React, { useState, useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import Avatar from '../ui/Avatar';
import { 
  X, Mail, Building, Calendar, FileIcon, 
  UserPlus, Crown, ChevronRight, Download, MoreVertical, 
  Trash2, ShieldCheck, ShieldAlert, LogOut, Edit, Bell, 
  BellOff, ExternalLink, Image as ImageIcon,
  Search, Grid, List, ArrowLeft, ArrowRight,
  MessageSquare, FileText, FileSpreadsheet,
  File as GenericFile, Settings, Save, Shield
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Mock link data as defined in spec
const mockLinks = [
  {
    id: 'l1',
    url: 'https://www.figma.com/file/abc123',
    title: 'Mawby Brand Design System — Figma',
    domain: 'figma.com',
    favicon: 'https://www.figma.com/favicon.ico',
    description: 'Brand colors, typography, and component library',
    sharedBy: 'u2',
    conversationId: 'u1_u2',
    timestamp: '2024-05-10T09:30:00Z',
    category: 'docs',
  },
  {
    id: 'l2',
    url: 'https://github.com/mawbytec/app-repo',
    title: 'mawbytec/app-repo — GitHub',
    domain: 'github.com',
    favicon: 'https://github.com/favicon.ico',
    description: 'Main application repository — 12 open PRs',
    sharedBy: 'u4',
    conversationId: 'g1',
    timestamp: '2024-05-09T14:00:00Z',
    category: 'docs',
  },
  {
    id: 'l3',
    url: 'https://docs.google.com/spreadsheets/d/abc',
    title: 'Q2 KPI Tracker — Google Sheets',
    domain: 'docs.google.com',
    favicon: 'https://docs.google.com/favicon.ico',
    description: 'Team performance metrics and targets',
    sharedBy: 'u1',
    conversationId: 'g1',
    timestamp: '2024-05-08T10:00:00Z',
    category: 'docs',
  },
];

const RightPanel: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const conversation = state.activeConversation;
  const panel = state.rightPanel;

  // Selectors
  const conversationId = conversation?.id;
  const messages = conversationId ? state.messages[conversationId] || [] : [];
  
  const mediaItems = useMemo(() => {
    if (!conversationId) return [];
    return messages
      .filter(m => m.type === 'file' && m.fileType === 'image')
      .map(m => ({
        id: m.id,
        url: `https://picsum.photos/seed/${m.id}/800/600`,
        thumbnail: `https://picsum.photos/seed/${m.id}/400/300`,
        fileName: m.content,
        fileSize: m.fileSize,
        timestamp: m.timestamp,
        senderId: m.senderId
      }));
  }, [messages, conversationId]);

  const fileItems = useMemo(() => {
    if (!conversationId) return [];
    return messages
      .filter(m => m.type === 'file' && m.fileType !== 'image')
      .map(m => ({
        id: m.id,
        fileName: m.content,
        fileType: m.fileType,
        fileSize: m.fileSize,
        timestamp: m.timestamp,
        senderId: m.senderId
      }));
  }, [messages, conversationId]);

  const linksItems = useMemo(() => {
    if (!conversationId) return [];
    return mockLinks.filter(l => l.conversationId === conversationId);
  }, [conversationId]);

  if (!conversation) return null;

  const handleClose = () => dispatch({ type: 'TOGGLE_RIGHT_PANEL', payload: false });
  const isGroup = conversation.type === 'group';
  const group = isGroup ? state.groups.find(g => g.id === conversation.id) : null;
  const isAdmin = (uid: string) => group?.admins.includes(uid) || state.currentUser?.role === 'admin';
  const isMeAdmin = state.currentUser ? isAdmin(state.currentUser.id) : false;

  const handleJumpToMessage = (messageId: string) => {
    const element = document.getElementById(`msg-${messageId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('bg-yellow-100/50');
      setTimeout(() => element.classList.remove('bg-yellow-100/50'), 2000);
      handleClose();
    }
  };

  const handleMute = () => {
    if (!group) return;
    dispatch({ type: 'TOGGLE_MUTE_GROUP', payload: group.id });
    dispatch({ 
      type: 'ADD_TOAST', 
      payload: { 
        message: group.muted ? `🔔 ${group.name} unmuted` : `🔕 ${group.name} muted`, 
        type: 'info' 
      } 
    });
  };

  const handleDownload = (fileName: string) => {
    dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${fileName}...`, type: 'info' } });
  };

  const handleLeaveGroup = () => {
    if (!group) return;
    dispatch({ type: 'OPEN_MODAL', payload: { type: 'leaveGroup', data: { group } } });
  };

  const handleKickMember = (user: any) => {
    dispatch({
      type: 'OPEN_MODAL',
      payload: {
        type: 'confirm',
        data: {
          title: 'Remove Member',
          confirmStyle: 'danger',
          body: `Are you sure you want to remove ${user.name} from this group? They will lose access to all message history.`,
          confirmLabel: 'Remove Member',
          onConfirm: async () => {
            dispatch({
              type: 'REMOVE_GROUP_MEMBER',
              payload: {
                groupId: group!.id,
                userId: user.id,
                systemMessage: {
                  id: `sys${Date.now()}`,
                  senderId: 'system',
                  content: `${state.currentUser?.name} removed ${user.name} from the group`,
                  timestamp: new Date().toISOString(),
                  type: 'text',
                  reactions: []
                }
              }
            });
            dispatch({ type: 'ADD_TOAST', payload: { message: `✅ ${user.name} removed`, type: 'info' } });
          }
        }
      }
    });
  };

  const handlePromoteAdmin = (userId: string) => {
    const user = state.users.find(u => u.id === userId);
    dispatch({
      type: 'PROMOTE_TO_ADMIN',
      payload: {
        groupId: group!.id,
        userId,
        systemMessage: {
          id: `sys${Date.now()}`,
          senderId: 'system',
          content: `${user?.name} is now a group admin`,
          timestamp: new Date().toISOString(),
          type: 'text',
          reactions: []
        }
      }
    });
    dispatch({ type: 'ADD_TOAST', payload: { message: `👑 ${user?.name} promoted to Admin`, type: 'success' } });
  };

  const renderTabContent = () => {
    switch (panel.activeTab) {
      case 'members':
        if (!isGroup) return null;
        const members = state.users.filter(u => group?.members.includes(u.id));
        return (
          <div className="p-4 space-y-4">
            {isMeAdmin && (
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2 h-9 border-dashed border-primary/50 text-primary hover:bg-primary/5 rounded-xl font-bold text-xs"
                onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'addMember', data: { group } } })}
              >
                <UserPlus className="h-4 w-4" /> Add Team Member
              </Button>
            )}
            <div className="space-y-2">
              {members.map(member => (
                <div key={member.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-xl group transition-all">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={member.name} src={member.avatar} size="sm" status={member.status} showStatus />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-foreground">{member.name}</p>
                      {group?.admins.includes(member.id) && (
                        <div className="flex items-center gap-1 text-[9px] text-orange-600 font-bold uppercase tracking-tighter">
                          <Crown className="h-2.5 w-2.5" />
                          <span>Admin</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {isMeAdmin && member.id !== state.currentUser?.id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1 hover:bg-muted rounded-lg text-muted-foreground"><MoreVertical className="h-3.5 w-3.5" /></button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-border min-w-[160px] rounded-xl shadow-xl z-[var(--z-dropdown)]">
                        {!group?.admins.includes(member.id) ? (
                          <DropdownMenuItem onClick={() => handlePromoteAdmin(member.id)}>
                            <ShieldCheck className="h-4 w-4 text-secondary" /> Make Group Admin
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => dispatch({ type: 'DEMOTE_FROM_ADMIN', payload: { groupId: group!.id, userId: member.id } })}>
                            <ShieldAlert className="h-4 w-4 text-muted-foreground" /> Remove Admin Role
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive focus:bg-destructive/10" onClick={() => handleKickMember(member)}>
                          <Trash2 className="h-4 w-4" /> Remove from Group
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'about':
        if (isGroup) {
          return (
            <div className="p-6 flex flex-col items-center text-center">
              <div className="h-20 w-20 rounded-2xl bg-secondary flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-secondary/20 relative">
                {group?.name[0]}
                {isMeAdmin && (
                  <button 
                    className="absolute -bottom-1 -right-1 p-2 bg-card border border-border rounded-lg shadow-md hover:text-primary transition-all"
                    onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'editGroup', data: { group } } })}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                )}
              </div>
              <h2 className="mt-4 text-xl font-bold font-headline text-foreground">{group?.name}</h2>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed px-4">{group?.description || 'No description provided.'}</p>
              
              <div className="w-full mt-8 space-y-3">
                <Button variant="outline" className="w-full gap-2 rounded-xl h-11 border-border" onClick={handleMute}>
                  {group?.muted ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                  <span>{group?.muted ? 'Unmute Group' : 'Mute Notifications'}</span>
                </Button>
                {group?.createdBy !== state.currentUser?.id && (
                  <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/10 gap-2 h-11 rounded-xl" onClick={handleLeaveGroup}>
                    <LogOut className="h-4 w-4" /> Leave Group
                  </Button>
                )}
              </div>
            </div>
          );
        } else {
          const userId = conversation.id.split('_').find(id => id !== state.currentUser?.id);
          const user = state.users.find(u => u.id === userId);
          return (
            <div className="p-6 flex flex-col items-center text-center">
              <Avatar name={user?.name || ''} src={user?.avatar} size="xl" status={user?.status} showStatus />
              <h2 className="mt-4 text-xl font-bold font-headline text-foreground">{user?.name}</h2>
              <Badge variant="secondary" className="mt-2 bg-secondary/10 text-secondary border-none uppercase tracking-tighter">{user?.role}</Badge>
              
              <div className="w-full mt-8 space-y-4 text-left">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Mail className="h-4 w-4" /></div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Email</p>
                    <p className="text-sm font-bold truncate">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Building className="h-4 w-4" /></div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Department</p>
                    <p className="text-sm font-bold">{user?.department}</p>
                  </div>
                </div>
              </div>

              <div className="w-full mt-8 flex gap-3">
                <Button className="flex-1 rounded-xl h-11 bg-primary text-white hover:bg-primary/90">Message</Button>
                <Button variant="outline" className="flex-1 rounded-xl h-11 border-border" onClick={() => {
                  navigator.clipboard.writeText(user?.email || '');
                  dispatch({ type: 'ADD_TOAST', payload: { message: 'Email copied to clipboard!', type: 'success' } });
                }}>Copy Email</Button>
              </div>
            </div>
          );
        }

      case 'settings':
        if (!isGroup || !isMeAdmin) return null;
        return (
          <div className="p-6 space-y-8">
            <div>
               <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                 <Shield className="h-3.5 w-3.5" /> Messaging Permissions
               </h4>
               <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-wider">Group Mode</Label>
                    <Select 
                      value={group?.settings?.mode || 'open'} 
                      onValueChange={(val) => dispatch({ type: 'UPDATE_GROUP_SETTINGS', payload: { groupId: group!.id, settings: { mode: val } } })}
                    >
                      <SelectTrigger className="rounded-xl border-border h-11 bg-muted/20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="open">Open (Everyone)</SelectItem>
                        <SelectItem value="readonly">Read-only (Admins Only)</SelectItem>
                        <SelectItem value="announcement">Announcement Mode</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
               </div>
            </div>

            <div>
               <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                 <UserPlus className="h-3.5 w-3.5" /> Administration
               </h4>
               <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-card">
                    <span className="text-xs font-medium">Allow members to invite</span>
                    <Button variant="ghost" size="sm" className="text-[10px] uppercase font-bold text-primary">Toggle</Button>
                  </div>
               </div>
            </div>
            
            <div className="pt-4 border-t">
              <Button className="w-full gap-2 rounded-xl h-11 bg-primary text-white hover:bg-primary/90">
                <Save className="h-4 w-4" />
                Save Preferences
              </Button>
            </div>
          </div>
        );

      case 'media':
        return (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Media Files</h4>
              <div className="flex gap-1 bg-muted p-1 rounded-lg">
                <button 
                  onClick={() => dispatch({ type: 'SET_MEDIA_VIEW', payload: 'grid' })}
                  className={cn("p-1.5 rounded-md", panel.mediaView === 'grid' ? "bg-card shadow-sm text-primary" : "text-muted-foreground")}
                >
                  <Grid className="h-3.5 w-3.5" />
                </button>
                <button 
                  onClick={() => dispatch({ type: 'SET_MEDIA_VIEW', payload: 'list' })}
                  className={cn("p-1.5 rounded-md", panel.mediaView === 'list' ? "bg-card shadow-sm text-primary" : "text-muted-foreground")}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            
            {mediaItems.length > 0 ? (
              panel.mediaView === 'grid' ? (
                <div className="grid grid-cols-3 gap-2">
                  {mediaItems.map((item, idx) => (
                    <div 
                      key={item.id} 
                      className="aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer group relative"
                      onClick={() => dispatch({ type: 'OPEN_LIGHTBOX', payload: { items: mediaItems, index: idx } })}
                    >
                      <img src={item.thumbnail} alt={item.fileName} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Search className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {mediaItems.map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded-xl group transition-all">
                      <img src={item.thumbnail} className="h-12 w-12 rounded-lg object-cover shrink-0" alt={item.fileName} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{item.fileName}</p>
                        <p className="text-[10px] text-muted-foreground">{item.fileSize} • {format(new Date(item.timestamp), 'MMM d')}</p>
                      </div>
                      <button className="p-1.5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary transition-all" onClick={() => handleDownload(item.fileName)}>
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="py-12 text-center opacity-50">
                <ImageIcon className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs">No media shared yet</p>
              </div>
            )}
          </div>
        );

      case 'files':
        return (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Shared Documents</h4>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-7 gap-1 text-[10px] font-bold uppercase border border-transparent hover:border-border">
                    Sort: {panel.filesSort} <ChevronRight className="h-3 w-3 rotate-90" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card min-w-[140px] rounded-xl z-[var(--z-dropdown)]">
                  <DropdownMenuItem onClick={() => dispatch({ type: 'SET_FILES_SORT', payload: 'newest' })}>Newest First</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => dispatch({ type: 'SET_FILES_SORT', payload: 'largest' })}>Largest First</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => dispatch({ type: 'SET_FILES_SORT', payload: 'nameAZ' })}>Name A-Z</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {fileItems.length > 0 ? (
              <div className="space-y-1">
                {fileItems.map(file => (
                  <div key={file.id} className="p-2 hover:bg-muted/50 rounded-xl group transition-all flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-muted rounded-lg shrink-0">
                        {file.fileType === 'pdf' ? <FileText className="h-4 w-4 text-red-500" /> : 
                         file.fileType === 'xlsx' ? <FileSpreadsheet className="h-4 w-4 text-green-600" /> :
                         <GenericFile className="h-4 w-4 text-blue-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{file.fileName}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">
                          {file.fileSize} • {format(new Date(file.timestamp), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="sm" className="h-7 text-[9px] font-bold uppercase tracking-wider gap-1" onClick={() => handleDownload(file.fileName)}>
                        <Download className="h-3 w-3" /> Download
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 text-[9px] font-bold uppercase tracking-wider gap-1" onClick={() => handleJumpToMessage(file.id)}>
                        <MessageSquare className="h-3 w-3" /> Jump
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center opacity-50">
                <FileIcon className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs">No files shared yet</p>
              </div>
            )}
          </div>
        );

      case 'links':
        return (
          <div className="p-4 space-y-4">
            <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Links & Links</h4>
            {linksItems.length > 0 ? (
              <div className="space-y-3">
                {linksItems.map(link => (
                  <div key={link.id} className="p-3 bg-muted/30 rounded-xl border border-border group hover:border-primary/30 transition-all">
                    <div className="flex items-start justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        {link.favicon ? <img src={link.favicon} className="h-4 w-4" alt="" /> : <ExternalLink className="h-4 w-4 text-muted-foreground" />}
                        <p className="text-xs font-bold truncate text-primary">{link.title}</p>
                      </div>
                      <button onClick={() => window.open(link.url, '_blank')} className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-primary">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground line-clamp-1 mb-2">{link.url}</p>
                    <p className="text-[10px] text-muted-foreground leading-relaxed italic line-clamp-2">{link.description}</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border opacity-0 group-hover:opacity-100 transition-opacity">
                       <p className="text-[9px] font-bold uppercase text-muted-foreground">Shared by {state.users.find(u => u.id === link.sharedBy)?.name}</p>
                       <Button variant="ghost" size="sm" className="h-6 text-[9px] font-bold" onClick={() => handleJumpToMessage(link.id)}>Jump to Chat</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center opacity-50">
                <ExternalLink className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs">No links shared yet</p>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div 
      className={cn(
        "w-[320px] border-l bg-card text-card-foreground h-full flex flex-col shrink-0 fixed right-0 top-0 transition-transform duration-300 z-[var(--z-right-panel)] shadow-2xl",
        panel.open ? "translate-x-0" : "translate-x-full shadow-none"
      )}
      style={{ top: '56px', height: 'calc(100vh - 56px)' }}
    >
      {/* Panel Header */}
      <div className="h-14 border-b flex items-center justify-between px-6 bg-card/50">
        <h3 className="font-bold text-sm">{isGroup ? 'Group Info' : 'User Profile'}</h3>
        <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground"><X className="h-4 w-4" /></button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-card sticky top-0 z-10 overflow-x-auto scrollbar-hide">
        {isGroup && (
          <button 
            onClick={() => dispatch({ type: 'SET_RIGHT_PANEL_TAB', payload: 'members' })}
            className={cn("px-4 py-3 text-[9px] font-bold tracking-widest relative transition-colors shrink-0", panel.activeTab === 'members' ? "text-primary" : "text-muted-foreground hover:text-foreground")}
          >
            MEMBERS
            {panel.activeTab === 'members' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
          </button>
        )}
        <button 
          onClick={() => dispatch({ type: 'SET_RIGHT_PANEL_TAB', payload: 'about' })}
          className={cn("px-4 py-3 text-[9px] font-bold tracking-widest relative transition-colors shrink-0", panel.activeTab === 'about' ? "text-primary" : "text-muted-foreground hover:text-foreground")}
        >
          ABOUT
          {panel.activeTab === 'about' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
        </button>
        <button 
          onClick={() => dispatch({ type: 'SET_RIGHT_PANEL_TAB', payload: 'media' })}
          className={cn("px-4 py-3 text-[9px] font-bold tracking-widest relative transition-colors shrink-0", panel.activeTab === 'media' ? "text-primary" : "text-muted-foreground hover:text-foreground")}
        >
          MEDIA
          {panel.activeTab === 'media' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
        </button>
        <button 
          onClick={() => dispatch({ type: 'SET_RIGHT_PANEL_TAB', payload: 'files' })}
          className={cn("px-4 py-3 text-[9px] font-bold tracking-widest relative transition-colors shrink-0", panel.activeTab === 'files' ? "text-primary" : "text-muted-foreground hover:text-foreground")}
        >
          FILES
          {panel.activeTab === 'files' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
        </button>
        <button 
          onClick={() => dispatch({ type: 'SET_RIGHT_PANEL_TAB', payload: 'links' })}
          className={cn("px-4 py-3 text-[9px] font-bold tracking-widest relative transition-colors shrink-0", panel.activeTab === 'links' ? "text-primary" : "text-muted-foreground hover:text-foreground")}
        >
          LINKS
          {panel.activeTab === 'links' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
        </button>
        {isGroup && isMeAdmin && (
          <button 
            onClick={() => dispatch({ type: 'SET_RIGHT_PANEL_TAB', payload: 'settings' })}
            className={cn("px-4 py-3 text-[9px] font-bold tracking-widest relative transition-colors shrink-0", panel.activeTab === 'settings' ? "text-primary" : "text-muted-foreground hover:text-foreground")}
          >
            SETTINGS
            {panel.activeTab === 'settings' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
          </button>
        )}
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-1">
        {renderTabContent()}
      </ScrollArea>
    </div>
  );
};

export default RightPanel;
