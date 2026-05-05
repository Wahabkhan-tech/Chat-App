
"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Search, Info, Paperclip, Send, Smile, X, File as FileIcon, Sparkles, Loader2, CornerDownRight, AtSign, ChevronDown, ChevronUp, VolumeX, Lock, ShieldAlert } from 'lucide-react';
import Avatar from '../ui/Avatar';
import MessageBubble from './MessageBubble';
import { Message } from '@/mock/messages';
import { format, isToday, isYesterday, isThisWeek } from 'date-fns';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { summarizeChat, SummarizeChatOutput } from '@/ai/flows/summarize-chat-flow';
import { Input } from '@/components/ui/input';
import MessageInput from './MessageInput';
import { Badge } from '@/components/ui/badge';

const DateDivider: React.FC<{ date: string }> = ({ date }) => {
  const dateObj = new Date(date);
  let label = format(dateObj, 'MMMM d, yyyy');
  if (isToday(dateObj)) label = 'Today';
  else if (isYesterday(dateObj)) label = 'Yesterday';
  else if (isThisWeek(dateObj)) label = format(dateObj, 'EEEE');

  return (
    <div className="flex items-center gap-4 my-8">
      <div className="h-px flex-1 bg-border" />
      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2 bg-background z-10">
        {label}
      </span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
};

const ChatArea: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<SummarizeChatOutput | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showScrollPill, setShowScrollPill] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeConversationId = state.activeConversation?.id;
  const rawMessages = activeConversationId ? state.messages[activeConversationId] || [] : [];
  
  const filteredMessages = useMemo(() => {
    if (!state.chatUI.isSearchActive || !state.chatUI.searchQuery) return rawMessages;
    return rawMessages.filter(m => 
      m.content.toLowerCase().includes(state.chatUI.searchQuery.toLowerCase())
    );
  }, [rawMessages, state.chatUI.isSearchActive, state.chatUI.searchQuery]);

  const typingUsers = activeConversationId ? state.typingUsers[activeConversationId] || [] : [];
  const meta = activeConversationId ? state.conversationMeta[activeConversationId] : null;
  const group = state.activeConversation?.type === 'group' ? state.groups.find(g => g.id === state.activeConversation?.id) : null;
  const isAdminOnly = group?.settings.messagePermission === 'admin_only';

  useEffect(() => {
    if (scrollRef.current && !state.chatUI.isSearchActive) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [rawMessages.length, activeConversationId, state.chatUI.isSearchActive]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 150;
    setShowScrollPill(!isAtBottom);
  };

  const handleAIBySummarize = async () => {
    if (rawMessages.length < 3) {
      toast({ title: "Not enough data", description: "Need at least a few messages for a summary." });
      return;
    }
    setIsSummarizing(true);
    setSummary(null);
    try {
      const messagesForAI = rawMessages.slice(-20).map(m => ({
        sender: state.users.find(u => u.id === m.senderId)?.name || 'Unknown',
        text: m.content,
        timestamp: m.timestamp
      }));
      const result = await summarizeChat({ messages: messagesForAI, context: state.activeConversation?.name });
      setSummary(result);
    } catch (error) {
      toast({ variant: "destructive", title: "AI Summary Failed" });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) return;

    if (state.chatUI.uploadedImages.length + files.length > 5) {
      dispatch({ type: 'ADD_TOAST', payload: { message: 'Max 5 images per message', type: 'error' } });
      return;
    }

    const newImages = files.map(file => ({
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`
    }));

    dispatch({ type: 'ADD_UPLOADED_IMAGES', payload: newImages });
  };

  if (!state.activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background p-8 text-center animate-in fade-in">
        <div className="w-64 h-64 mb-8 opacity-20 dark:invert">
           <img src="https://picsum.photos/seed/mawby-empty/400/400" alt="Select Chat" className="w-full h-full object-contain grayscale" />
        </div>
        <h2 className="text-2xl font-bold font-headline mb-2">Select a conversation</h2>
        <p className="text-muted-foreground max-w-md">Choose from your team members or groups to start collaborating.</p>
      </div>
    );
  }

  return (
    <div 
      className={cn("flex-1 flex flex-col bg-background overflow-hidden relative transition-all", isDragging && "bg-primary/5 ring-4 ring-inset ring-primary/20")}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Header */}
      <div className="h-14 border-b border-border bg-card text-card-foreground flex items-center justify-between px-6 shrink-0 z-20 shadow-sm">
        <div 
          className="flex items-center gap-3 cursor-pointer group/header hover:opacity-90 transition-all active:scale-[0.98]"
          onClick={() => dispatch({ type: 'TOGGLE_RIGHT_PANEL', payload: true })}
        >
          <Avatar 
            name={state.activeConversation.name} 
            src={state.activeConversation.avatar} 
            size="md" 
            status={state.activeConversation.type === 'dm' ? 'online' : undefined}
            showStatus={state.activeConversation.type === 'dm'}
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm leading-tight group-hover/header:text-primary transition-colors">{state.activeConversation.name}</h3>
              {meta?.muted && (
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    dispatch({ type: 'UNMUTE_CONVERSATION', payload: state.activeConversation!.id }); 
                  }}
                  className="flex items-center gap-1.5 px-2 py-0.5 bg-muted border rounded-full group hover:border-primary/30 transition-all"
                >
                  <VolumeX className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                  <span className="text-[10px] font-bold text-muted-foreground group-hover:text-primary">Muted</span>
                </button>
              )}
              {isAdminOnly && (
                <Badge variant="outline" className="h-5 px-1.5 gap-1 border-muted text-muted-foreground font-bold text-[9px] uppercase tracking-wider">
                  <Lock className="h-2.5 w-2.5" /> Admin Only
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-green-600 font-bold uppercase tracking-wider">
              {state.activeConversation.type === 'dm' ? 'Online' : `${group?.members.length || 0} Members`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10 gap-2 h-9" onClick={handleAIBySummarize} disabled={isSummarizing}>
            {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span className="hidden sm:inline">AI Summary</span>
          </Button>
          <button 
            onClick={() => dispatch({ type: 'SET_CHAT_SEARCH', payload: { active: !state.chatUI.isSearchActive, query: '' } })}
            className={cn('p-2 rounded-full transition-all h-9 w-9 flex items-center justify-center', state.chatUI.isSearchActive ? 'bg-muted text-primary' : 'hover:bg-muted text-muted-foreground')}
          >
            <Search className="h-4 w-4" />
          </button>
          <button onClick={() => dispatch({ type: 'TOGGLE_RIGHT_PANEL' })} className={cn('p-2 rounded-full transition-all h-9 w-9 flex items-center justify-center', state.rightPanel.open ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground')}>
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {state.chatUI.isSearchActive && (
        <div className="px-6 py-2 border-b bg-muted/30 flex items-center gap-2 animate-in slide-in-from-top-1 z-10">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search messages..." 
            className="flex-1 h-8 bg-transparent border-none focus-visible:ring-0 px-0 text-sm"
            value={state.chatUI.searchQuery}
            onChange={(e) => dispatch({ type: 'SET_CHAT_SEARCH', payload: { active: true, query: e.target.value } })}
            autoFocus
          />
          <button onClick={() => dispatch({ type: 'SET_CHAT_SEARCH', payload: { active: false, query: '' } })} className="p-1 hover:bg-muted rounded-full">
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      )}

      {/* Summary Banner */}
      {summary && (
        <div className="m-4 p-4 bg-primary/5 border border-primary/20 rounded-xl relative animate-in fade-in slide-in-from-top-2 z-10">
          <button onClick={() => setSummary(null)} className="absolute top-2 right-2 text-muted-foreground hover:text-primary"><X className="h-4 w-4" /></button>
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary mt-1 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-primary uppercase tracking-widest mb-1">AI Insights</h4>
              <p className="text-sm text-foreground leading-relaxed">{summary.summary}</p>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div 
        className="flex-1 overflow-y-auto p-6 scrollbar-hide scroll-smooth relative" 
        ref={scrollRef}
        onScroll={handleScroll}
      >
        {filteredMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 opacity-30">
            <Search className="h-12 w-12 mb-4" />
            <p className="text-sm font-bold uppercase tracking-widest">No messages found</p>
          </div>
        )}
        
        {filteredMessages.map((msg, idx) => {
          const prevMsg = filteredMessages[idx - 1];
          const showDivider = !prevMsg || format(new Date(msg.timestamp), 'yyyy-MM-dd') !== format(new Date(prevMsg.timestamp), 'yyyy-MM-dd');
          const isGrouped = prevMsg && prevMsg.senderId === msg.senderId && 
                            (new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime()) < 300000 && !showDivider;

          return (
            <React.Fragment key={msg.id}>
              {showDivider && <DateDivider date={msg.timestamp} />}
              <div id={`msg-${msg.id}`} className={cn("transition-all duration-1000", isGrouped ? "mt-1" : "mt-6")}>
                <MessageBubble 
                  message={msg} 
                  isFirstInGroup={!isGrouped}
                />
              </div>
            </React.Fragment>
          );
        })}

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 mt-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex -space-x-2">
              {typingUsers.slice(0, 3).map((u, i) => (
                <div key={i} className="h-5 w-5 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[8px] font-bold">
                  {u[0]}
                </div>
              ))}
            </div>
            <div className="px-3 py-1.5 bg-muted/40 rounded-2xl rounded-bl-none text-[10px] text-muted-foreground italic flex items-center gap-1.5">
              <span>{typingUsers.length === 1 ? `${typingUsers[0]} is typing` : typingUsers.length === 2 ? `${typingUsers[0]} and ${typingUsers[1]} are typing` : `${typingUsers.length} people are typing`}</span>
              <div className="flex gap-0.5">
                <div className="h-1 w-1 bg-muted-foreground rounded-full animate-bounce" />
                <div className="h-1 w-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="h-1 w-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Scroll Pill */}
      {showScrollPill && (
        <button 
          onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })}
          className="absolute bottom-24 right-8 bg-primary text-white p-2.5 rounded-full shadow-2xl hover:scale-110 transition-all z-30 animate-in bounce-in"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      )}

      <MessageInput />
    </div>
  );
};

export default ChatArea;
