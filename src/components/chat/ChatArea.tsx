
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Search, Info, Paperclip, Send, Smile, X, File as FileIcon, UserCircle, Users } from 'lucide-react';
import Avatar from '../ui/Avatar';
import MessageBubble from './MessageBubble';
import { Message } from '@/mock/messages';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ChatArea: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [inputText, setInputText] = useState('');
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: any } | null>(null);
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

  const handleFileAttach = () => {
    // Simulated file pick
    setAttachedFile({
      name: 'Design_Proposal_Mawby.pdf',
      size: '1.2 MB',
      type: 'pdf'
    });
    toast({
      title: "File attached",
      description: "Design_Proposal_Mawby.pdf is ready to send.",
    });
  };

  if (!state.activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#f9fafb] p-8 text-center">
        <div className="w-64 h-64 mb-8">
           <img src="https://picsum.photos/seed/empty/400/400" alt="Select Chat" className="w-full h-full object-contain opacity-50 grayscale" />
        </div>
        <h2 className="text-2xl font-bold font-headline mb-2">Select a conversation</h2>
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
    <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
      {/* Chat Header */}
      <div className="h-16 border-b flex items-center justify-between px-6 shrink-0">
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
            <h3 className="font-bold text-sm leading-tight">{state.activeConversation.name}</h3>
            <p className="text-[11px] text-accent font-semibold uppercase tracking-wider">
              {state.activeConversation.type === 'dm' ? 'Online' : 'Group Chat'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 hover:bg-muted rounded-full transition-all text-muted-foreground"><Search className="h-4 w-4" /></button>
          <button className="p-2 hover:bg-muted rounded-full transition-all text-muted-foreground"><Paperclip className="h-4 w-4" /></button>
          <button 
            onClick={() => dispatch({ type: 'TOGGLE_RIGHT_PANEL' })}
            className={cn('p-2 rounded-full transition-all', state.rightPanelOpen ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground')}
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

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
        <div className="bg-[#f9fafb] border border-border rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-sm">
          {attachedFile && (
            <div className="p-3 bg-white border-b flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileIcon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{attachedFile.name}</span>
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
              className="w-full p-4 bg-transparent outline-none resize-none min-h-[50px] max-h-[150px] text-sm"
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
                <button type="button" onClick={handleFileAttach} className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all">
                  <Paperclip className="h-4 w-4" />
                </button>
                <button type="button" className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all">
                  <Smile className="h-4 w-4" />
                </button>
                <button type="button" className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all">
                  <Users className="h-4 w-4" />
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
        <p className="text-[10px] text-muted-foreground text-center mt-3 uppercase tracking-tighter">
          Shift + Enter for new line. Files will be shared with all members.
        </p>
      </div>
    </div>
  );
};

export default ChatArea;
