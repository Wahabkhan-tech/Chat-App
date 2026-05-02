"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Search, Info, Paperclip, Send, Smile, X, File as FileIcon, Sparkles, Loader2 } from 'lucide-react';
import Avatar from '../ui/Avatar';
import MessageBubble from './MessageBubble';
import { Message } from '@/mock/messages';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { summarizeChat, SummarizeChatOutput } from '@/ai/flows/summarize-chat-flow';

const ChatArea: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [inputText, setInputText] = useState('');
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: any } | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<SummarizeChatOutput | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeConversationId = state.activeConversation?.id;
  const activeMessages = activeConversationId ? state.messages[activeConversationId] || [] : [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeMessages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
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
    };

    dispatch({
      type: 'SEND_MESSAGE',
      payload: { conversationId: activeConversationId, message: newMessage },
    });

    setInputText('');
    setAttachedFile(null);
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
        <div className="w-64 h-64 mb-8">
           <img src="https://picsum.photos/seed/empty/400/400" alt="Select Chat" className="w-full h-full object-contain opacity-50 grayscale" />
        </div>
        <h2 className="text-2xl font-bold font-headline mb-2 text-foreground">Select a conversation</h2>
        <p className="text-muted-foreground max-w-md">
          Choose from your direct messages or groups in the sidebar to start collaborating with your team.
        </p>
      </div>
    );
  }

  // Group messages by date
  const groupedMessages: Record<string, Message[]> = activeMessages.reduce((acc: any, msg) => {
    const date = format(new Date(msg.timestamp), 'yyyy-MM-dd');
    if (!acc[date]) acc[date] = [];
    acc[date].push(msg);
    return acc;
  }, {});

  return (
    <div className="flex-1 flex flex-col bg-background overflow-hidden relative">
      {/* Chat Header */}
      <div className="h-16 border-b border-border bg-card text-card-foreground flex items-center justify-between px-6 shrink-0">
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
            <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center text-white font-bold">
              {state.activeConversation.name[0]}
            </div>
          )}
          <div>
            <h3 className="font-bold text-sm leading-tight text-foreground">{state.activeConversation.name}</h3>
            <p className="text-[11px] text-accent font-semibold uppercase tracking-wider">
              {state.activeConversation.type === 'dm' ? 'Online' : 'Group Chat'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary hover:bg-primary/10 gap-2"
            onClick={handleAIBySummarize}
            disabled={isSummarizing}
          >
            {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span className="hidden sm:inline">AI Summary</span>
          </Button>
          <button className="p-2 hover:bg-muted rounded-full transition-all text-muted-foreground"><Search className="h-4 w-4" /></button>
          <button 
            onClick={() => dispatch({ type: 'TOGGLE_RIGHT_PANEL' })}
            className={cn('p-2 rounded-full transition-all', state.rightPanelOpen ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground')}
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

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
      <div className="flex-1 overflow-y-auto p-6 scrollbar-hide" ref={scrollRef}>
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
              <MessageBubble 
                key={msg.id} 
                message={msg} 
                isFirstInGroup={idx === 0 || messages[idx - 1].senderId !== msg.senderId}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Message Input */}
      <div className="p-6 pt-0">
        <div className="bg-card border border-border rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-sm">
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
                  handleSendMessage(e);
                }
              }}
            />
            <div className="px-4 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button type="button" className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all">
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
