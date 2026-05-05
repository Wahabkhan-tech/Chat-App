
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Paperclip, Send, Smile, X, CornerDownRight, AtSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Message, FileType } from '@/mock/messages';
import Avatar from '../ui/Avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

const MessageInput: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [inputText, setInputText] = useState('');
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: FileType } | null>(null);
  
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeConversation = state.activeConversation;
  const isEditing = !!state.chatUI.editingMessageId;

  const groupMembers = activeConversation?.type === 'group' 
    ? state.users.filter(u => 
        state.groups.find(g => g.id === activeConversation.id)?.members.includes(u.id) && 
        u.id !== state.currentUser?.id &&
        u.isActive
      )
    : [];

  const filteredMembers = groupMembers.filter(m => 
    m.name.toLowerCase().includes(mentionSearch.toLowerCase())
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [inputText]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputText.trim() && !attachedFile) || !activeConversation || isEditing) return;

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
      mentions: extractMentions(inputText)
    };

    dispatch({
      type: 'SEND_MESSAGE',
      payload: { conversationId: activeConversation.id, message: newMessage },
    });

    // Handle notifications for mentions
    newMessage.mentions?.forEach(uid => {
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          id: `notif_${Date.now()}_${uid}`,
          message: `${state.currentUser?.name} mentioned you in ${activeConversation.name}`,
          conversationId: activeConversation.id,
          timestamp: newMessage.timestamp,
          read: false,
          type: 'mention'
        }
      });
    });

    setInputText('');
    setAttachedFile(null);
  };

  const extractMentions = (text: string) => {
    const matches = text.match(/@\[(.*?)\]\((.*?)\)/g);
    return matches ? matches.map(m => m.match(/\((.*?)\)/)![1]) : [];
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInputText(value);

    if (activeConversation?.type === 'group') {
      const lastChar = value[value.length - 1];
      const atIndex = value.lastIndexOf('@');
      
      if (atIndex !== -1 && (atIndex === 0 || value[atIndex - 1] === ' ')) {
        const query = value.slice(atIndex + 1);
        if (!query.includes(' ')) {
          setShowMentions(true);
          setMentionSearch(query);
          setHighlightedIndex(0);
        } else {
          setShowMentions(false);
        }
      } else {
        setShowMentions(false);
      }
    }
  };

  const selectMember = (user: any) => {
    const atIndex = inputText.lastIndexOf('@');
    const newText = inputText.slice(0, atIndex) + `@[${user.name}](${user.id}) ` + inputText.slice(inputText.length);
    setInputText(newText);
    setShowMentions(false);
    textareaRef.current?.focus();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
    }
  };

  return (
    <div className="p-6 pt-0 relative">
      {/* Mention Picker */}
      {showMentions && filteredMembers.length > 0 && (
        <div className="absolute bottom-full left-6 right-6 mb-2 bg-card border rounded-2xl shadow-2xl overflow-hidden z-30 animate-in slide-in-from-bottom-2 duration-200">
          <div className="p-3 border-b bg-muted/30">
            <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <AtSign className="h-3 w-3" /> Mention a team member
            </h4>
          </div>
          <ScrollArea className="max-h-[240px]">
            <div className="p-1">
              {filteredMembers.map((member, idx) => (
                <button
                  key={member.id}
                  className={cn(
                    "w-full flex items-center gap-3 p-2 rounded-xl transition-all text-left",
                    highlightedIndex === idx ? "bg-primary/10" : "hover:bg-muted"
                  )}
                  onClick={() => selectMember(member)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                >
                  <Avatar name={member.name} src={member.avatar} size="sm" status={member.status} showStatus />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{member.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{member.department}</p>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      <div className={cn(
        "bg-card border border-border rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-sm",
        isEditing && "opacity-50 cursor-not-allowed grayscale-[0.5]"
      )}>
        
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
              <AtSign className="h-4 w-4 text-primary" />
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
            ref={textareaRef}
            disabled={isEditing}
            placeholder={isEditing ? "Finish editing the message above first" : `Message ${activeConversation?.name}...`}
            className="w-full p-4 bg-transparent outline-none resize-none min-h-[56px] max-h-[150px] text-sm text-foreground"
            rows={1}
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (showMentions) {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setHighlightedIndex(i => (i + 1) % filteredMembers.length);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setHighlightedIndex(i => (i - 1 + filteredMembers.length) % filteredMembers.length);
                } else if (e.key === 'Enter' || e.key === 'Tab') {
                  e.preventDefault();
                  selectMember(filteredMembers[highlightedIndex]);
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  setShowMentions(false);
                }
              } else if (e.key === 'Enter' && !e.shiftKey) {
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
                disabled={isEditing}
                className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all disabled:opacity-50"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <button type="button" disabled={isEditing} className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all disabled:opacity-50">
                <Smile className="h-4 w-4" />
              </button>
            </div>
            <button 
              type="submit" 
              disabled={(!inputText.trim() && !attachedFile) || isEditing}
              className={cn(
                'p-2 rounded-xl transition-all flex items-center gap-2 px-4 shadow-md',
                (inputText.trim() || attachedFile) && !isEditing ? 'bg-primary text-white hover:bg-primary/90' : 'bg-muted text-muted-foreground cursor-not-allowed'
              )}
            >
              <span className="text-xs font-bold uppercase tracking-wider">Send</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MessageInput;
