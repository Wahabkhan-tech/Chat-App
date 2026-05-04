"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Search, Info, Paperclip, Send, Smile, X, File as FileIcon, Sparkles, Loader2, CornerDownRight } from 'lucide-react';
import Avatar from '../ui/Avatar';
import MessageBubble from './MessageBubble';
import { Message, FileType } from '@/mock/messages';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { summarizeChat, SummarizeChatOutput } from '@/ai/flows/summarize-chat-flow';
import { Input } from '@/components/ui/input';

const ChatArea: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [inputText, setInputText] = useState('');
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: FileType } | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<SummarizeChatOutput | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeConversationId = state.activeConversation?.id;
  const rawMessages = activeConversationId ? state.messages[activeConversationId] || [] : [];
  
  const activeMessages = rawMessages.filter(m => 
    m.content.toLowerCase().includes(localSearch.toLowerCase())
  );

  useEffect(() => {
    if (scrollRef.current && !localSearch) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeMessages.length, activeConversationId]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputText.trim() && !attachedFile) || !activeConversationId) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      senderId: state.currentUser?.id || 'u1',
      content: attachedFile ? attachedFile.name : inputText,
      timestamp: new Date().toISOString(),
      type: attachedFile ? 'file' : 'text',
      fileType: attachedFile ? attachedFile.type : undefined,
      fileSize: attachedFile ? attachedFile.size : undefined,
      reactions: [],
      replyTo: state.replyingTo?.id,
    };

    dispatch({
      type: 'SEND_MESSAGE',
      payload: { conversationId: activeConversationId, message: newMessage },
    });

    setInputText('');
    setAttachedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    let type: FileType = 'pdf';
    
    if (['jpg', 'jpeg', 'png', 'gif'].includes(extension || '')) type = 'image';
    else if (['xlsx', 'xls', 'csv'].includes(extension || '')) type = 'xlsx';
    else if (['pptx', 'ppt'].includes(extension || '')) type = 'pptx';
    else if (['docx', 'doc'].includes(extension || '')) type = 'docx';

    setAttachedFile({
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      type
    });
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleAIBySummarize = async () => {
    if (activeMessages.length < 3) {
      toast({
        title: "Not enough data",
        description: "Need at least a few messages to generate a meaningful summary.",
      });
      return;
    }

    setIsSummarizing(true);
    setSummary(null);

    try {
      const messagesForAI = activeMessages.slice(-20).map(m => {
        const sender = state.users.find(u => u.id === m.senderId);
        return {
          sender: sender?.name || 'Unknown',
          text: m.content,
          timestamp: m.timestamp
        };
      });

      const result = await summarizeChat({
        messages: messagesForAI,
        context: state.activeConversation?.name || 'General Conversation'
      });
      setSummary(result);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "AI Summary Failed",
        description: "Could not generate summary at this time.",
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  if (!state.activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background p-8 text-center">
        <div className="w-64 h-64 mb-8 opacity-50">
           <img src="https://picsum.photos/seed/empty/400/400" alt="Select Chat" className="w-full h-full object-contain grayscale" />
        </div>
        <h2 className="text-2xl font-bold font-headline mb-2 text-foreground">Select a conversation</h2>
        <p className="text-muted-foreground max-w-md">
          Choose from your direct messages or groups in the sidebar to start collaborating with your team.
        </p>
      </div>
    );
  }

  const groupedMessages: Record<string, Message[]> = activeMessages.reduce((acc: any, msg) => {
    const date = format(new Date(msg.timestamp), 'yyyy-MM-dd');
    if (!acc[date]) acc[date] = [];
    acc[date].push(msg);
    return acc;
  }, {});

  return (
    <div 
      className={cn("flex-1 flex flex-col bg-background overflow-hidden relative transition-all", isDragging && "bg-primary/5")}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-primary/20 backdrop-blur-sm pointer-events-none">
          <div className="bg-card p-8 rounded-3xl border-2 border-dashed border-primary shadow-2xl flex flex-col items-center">
            <Paperclip className="h-12 w-12 text-primary animate-bounce mb-4" />
            <h3 className="text-xl font-bold">Drop files to upload</h3>
          </div>
        </div>
      )}

      {/* Chat Header */}
      <div className="h-14 border-b border-border bg-card text-card-foreground flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-3">
          {state.activeConversation.type === 'dm' ? (
            <Avatar 
              name={state.activeConversation.name} 
              src={state.activeConversation.avatar} 
              size="md" 
              status="online" 
              showStatus 
            />
          ) : (
            <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center text-white font-bold shadow-sm">
              {state.activeConversation.name[0]}
            </div>
          )}
          <div>
            <h3 className="font-bold text-sm leading-tight text-foreground">{state.activeConversation.name}</h3>
            <p className="text-[11px] text-green-600 font-semibold uppercase tracking-wider">
              {state.activeConversation.type === 'dm' ? 'Online' : 'Group Chat'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary hover:bg-primary/10 gap-2 h-9 px-3"
            onClick={handleAIBySummarize}
            disabled={isSummarizing}
          >
            {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span className="hidden sm:inline">AI Summary</span>
          </Button>
          <button 
            onClick={() => setIsSearchVisible(!isSearchVisible)}
            className={cn('p-2 rounded-full transition-all h-9 w-9 flex items-center justify-center', isSearchVisible ? 'bg-muted text-primary' : 'hover:bg-muted text-muted-foreground')}
          >
            <Search className="h-4 w-4" />
          </button>
          <button 
            onClick={() => dispatch({ type: 'TOGGLE_RIGHT_PANEL' })}
            className={cn('p-2 rounded-full transition-all h-9 w-9 flex items-center justify-center', state.rightPanel.open ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground')}
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chat Search Banner */}
      {isSearchVisible && (
        <div className="px-6 py-2 border-b bg-muted/30 flex items-center gap-2 animate-in slide-in-from-top-1">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search in this conversation..." 
            className="flex-1 h-8 bg-transparent border-none focus-visible:ring-0 px-0"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            autoFocus
          />
          <button 
            onClick={() => {
              setLocalSearch('');
              setIsSearchVisible(false);
            }} 
            className="p-1 hover:bg-muted rounded-full"
          >
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      )}

      {/* Summary Banner */}
      {summary && (
        <div className="m-4 p-4 bg-primary/5 border border-primary/20 rounded-xl relative animate-in fade-in slide-in-from-top-2">
          <button 
            onClick={() => setSummary(null)} 
            className="absolute top-2 right-2 text-muted-foreground hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary mt-1 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-primary uppercase tracking-wider mb-1">AI Conversation Summary</h4>
              <p className="text-sm text-foreground leading-relaxed">{summary.summary}</p>
              {summary.actionItems.length > 0 && (
                <div className="mt-3">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Action Items</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    {summary.actionItems.map((item, i) => (
                      <li key={i} className="text-xs text-foreground">{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-6 scrollbar-hide scroll-smooth" ref={scrollRef}>
        {activeMessages.length === 0 && localSearch && (
          <div className="flex flex-col items-center justify-center py-10 opacity-50">
            <Search className="h-10 w-10 mb-2" />
            <p className="text-sm">No messages matching "{localSearch}"</p>
          </div>
        )}
        {Object.entries(groupedMessages).map(([date, messages]) => (
          <div key={date} className="space-y-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-border" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2">
                {format(new Date(date), 'MMMM d, yyyy')}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>
            {messages.map((msg, idx) => (
              <div key={msg.id} id={`msg-${msg.id}`} className="transition-colors duration-1000">
                <MessageBubble 
                  message={msg} 
                  isFirstInGroup={idx === 0 || messages[idx - 1].senderId !== msg.senderId}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Message Input Container */}
      <div className="p-6 pt-0">
        <div className="bg-card border border-border rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-sm">
          
          {/* Replying Banner */}
          {state.replyingTo && (
            <div className="p-3 bg-muted/40 border-b border-border flex items-center justify-between animate-in slide-in-from-bottom-1">
              <div className="flex items-center gap-3 min-w-0">
                <CornerDownRight className="h-4 w-4 text-primary" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-primary uppercase">Replying to {state.users.find(u => u.id === state.replyingTo?.senderId)?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{state.replyingTo.content}</p>
                </div>
              </div>
              <button onClick={() => dispatch({ type: 'SET_REPLYING_TO', payload: null })} className="p-1 hover:bg-muted rounded-full">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {attachedFile && (
            <div className="p-3 bg-muted/30 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileIcon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-foreground">{attachedFile.name}</span>
                <span className="text-[10px] text-muted-foreground">({attachedFile.size})</span>
              </div>
              <button onClick={() => setAttachedFile(null)} className="text-muted-foreground hover:text-red-500">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          
          <form onSubmit={handleSendMessage} className="flex flex-col">
            <textarea
              placeholder={`Message ${state.activeConversation.name}...`}
              className="w-full p-4 bg-transparent outline-none resize-none min-h-[50px] max-h-[150px] text-sm text-foreground"
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <div className="px-4 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                <button 
                  type="button" 
                  className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <button type="button" className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all">
                  <Smile className="h-4 w-4" />
                </button>
              </div>
              <button 
                type="submit" 
                disabled={!inputText.trim() && !attachedFile}
                className={cn(
                  'p-2 rounded-xl transition-all flex items-center gap-2 px-4 shadow-md',
                  inputText.trim() || attachedFile ? 'bg-primary text-white hover:bg-primary/90' : 'bg-muted text-muted-foreground cursor-not-allowed'
                )}
              >
                <span className="text-xs font-bold uppercase tracking-wider">Send</span>
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
