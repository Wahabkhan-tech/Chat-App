
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Paperclip, Send, Smile, X, CornerDownRight, AtSign, Lock, ShieldAlert, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Message, FileType, MessageImage } from '@/mock/messages';
import Avatar from '../ui/Avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

const MessageInput: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [inputText, setInputText] = useState('');
  
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeConversation = state.activeConversation;
  const group = activeConversation?.type === 'group' ? state.groups.find(g => g.id === activeConversation.id) : null;
  const isEditing = !!state.chatUI.editingMessageId;
  const isAdmin = state.currentUser?.role === 'admin' || (group?.admins.includes(state.currentUser?.id || ''));
  
  const isReadOnly = group?.settings?.messagePermission === 'admin_only' && !isAdmin;
  const isAnnouncement = group?.settings?.messagePermission === 'announcement' && !isAdmin;

  const uploadedImages = state.chatUI.uploadedImages;

  const groupMembers = group 
    ? state.users.filter(u => group.members.includes(u.id) && u.id !== state.currentUser?.id && u.isActive)
    : [];

  const filteredMembers = groupMembers.filter(m => 
    m.name.toLowerCase().includes(mentionSearch.toLowerCase())
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [inputText]);

  const processFiles = (files: FileList | File[]) => {
    const fileList = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (fileList.length === 0) return;

    if (uploadedImages.length + fileList.length > 5) {
      dispatch({ type: 'ADD_TOAST', payload: { message: 'Max 5 images per message', type: 'error' } });
      return;
    }

    const newImages = fileList.map(file => ({
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`
    }));

    dispatch({ type: 'ADD_UPLOADED_IMAGES', payload: newImages });
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    if (e.clipboardData.files.length > 0) {
      e.preventDefault();
      processFiles(e.clipboardData.files);
    }
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputText.trim() && uploadedImages.length === 0) || !activeConversation || isEditing || isReadOnly || isAnnouncement) return;

    const msgId = `m${Date.now()}`;
    const newMessage: Message = {
      id: msgId,
      senderId: state.currentUser?.id || 'u1',
      content: inputText.trim(),
      timestamp: new Date().toISOString(),
      type: uploadedImages.length > 0 ? 'image' : 'text',
      images: uploadedImages.map(img => ({ url: img.previewUrl, name: img.name, size: img.size })),
      reactions: [],
      replyTo: state.replyingTo?.id,
      mentions: extractMentions(inputText),
      status: 'sending'
    };

    dispatch({ type: 'SEND_MESSAGE', payload: { conversationId: activeConversation.id, message: newMessage } });

    // Mock status flow
    setTimeout(() => dispatch({ type: 'SET_MESSAGE_STATUS', payload: { conversationId: activeConversation.id, messageId: msgId, status: 'delivered' } }), 1000);
    setTimeout(() => dispatch({ type: 'SET_MESSAGE_STATUS', payload: { conversationId: activeConversation.id, messageId: msgId, status: 'seen' } }), 2500);

    // Notifications
    const recipients = activeConversation.type === 'dm' 
      ? [activeConversation.id.split('_').find(id => id !== state.currentUser?.id)!]
      : group?.members.filter(m => m !== state.currentUser?.id) || [];

    recipients.forEach(uid => {
      const isMentioned = newMessage.mentions?.includes(uid);
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          id: `n_${Date.now()}_${uid}`,
          type: isMentioned ? 'mention' : (activeConversation.type === 'dm' ? 'dm_message' : 'group_message'),
          recipientId: uid,
          senderId: state.currentUser?.id,
          conversationId: activeConversation.id,
          messageId: msgId,
          title: isMentioned ? `Mentioned in ${activeConversation.name}` : (activeConversation.type === 'dm' ? state.currentUser?.name : activeConversation.name) || 'New Message',
          body: isMentioned ? `${state.currentUser?.name} tagged you` : `${state.currentUser?.name}: ${newMessage.content.slice(0, 50) || (uploadedImages.length > 0 ? 'Sent images' : '')}`,
          timestamp: newMessage.timestamp,
          read: false
        }
      });
    });

    setInputText('');
    dispatch({ type: 'SET_REPLYING_TO', payload: null });
    dispatch({ type: 'CLEAR_UPLOADED_IMAGES' });
  };

  const extractMentions = (text: string) => {
    const matches = text.match(/@\[(.*?)\]\((.*?)\)/g);
    return matches ? matches.map(m => m.match(/\((.*?)\)/)![1]) : [];
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInputText(value);

    if (activeConversation?.type === 'group') {
      const atIndex = value.lastIndexOf('@');
      if (atIndex !== -1 && (atIndex === 0 || value[atIndex - 1] === ' ')) {
        const query = value.slice(atIndex + 1);
        if (!query.includes(' ')) {
          setShowMentions(true);
          setMentionSearch(query);
          setHighlightedIndex(0);
        } else setShowMentions(false);
      } else setShowMentions(false);
    }
  };

  const selectMember = (user: any) => {
    const atIndex = inputText.lastIndexOf('@');
    const newText = inputText.slice(0, atIndex) + `@[${user.name}](${user.id}) ` + inputText.slice(inputText.length);
    setInputText(newText);
    setShowMentions(false);
    textareaRef.current?.focus();
  };

  const openPreviewLightbox = (idx: number) => {
    dispatch({
      type: 'OPEN_LIGHTBOX',
      payload: {
        items: uploadedImages.map(img => ({
          id: img.previewUrl,
          url: img.previewUrl,
          fileName: img.name,
          timestamp: new Date().toISOString(),
          senderId: state.currentUser?.id
        })),
        index: idx
      }
    });
  };

  if (isReadOnly || isAnnouncement) {
    return (
      <div className="p-6 pt-0">
        <div className="bg-muted/50 border-2 border-dashed border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2 animate-in slide-in-from-bottom-2">
          {isReadOnly ? <Lock className="h-5 w-5 text-muted-foreground" /> : <ShieldAlert className="h-5 w-5 text-primary" />}
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
            {isReadOnly ? "Read-Only: Only admins can send messages in this group" : "Announcement Channel: Only admins can post here"}
          </p>
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter opacity-60">You can still read messages and react to them</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 pt-0 relative">
      {/* Mentions */}
      {showMentions && filteredMembers.length > 0 && (
        <div className="absolute bottom-full left-6 right-6 mb-2 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-30 animate-in slide-in-from-bottom-2 duration-200">
          <div className="p-3 border-b border-border bg-muted/30 flex justify-between items-center">
            <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><AtSign className="h-3 w-3" /> Team Member</h4>
            <span className="text-[9px] text-muted-foreground font-bold">TAB TO SELECT</span>
          </div>
          <ScrollArea className="max-h-[240px]">
            <div className="p-1.5">
              {filteredMembers.map((member, idx) => (
                <button
                  key={member.id}
                  className={cn("w-full flex items-center gap-3 p-2.5 rounded-xl transition-all text-left", highlightedIndex === idx ? "bg-primary/10 ring-1 ring-primary/20" : "hover:bg-muted")}
                  onClick={() => selectMember(member)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                >
                  <Avatar name={member.name} src={member.avatar} size="sm" status={member.status} showStatus />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{member.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">{member.department}</p>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      <div className={cn("bg-card border border-border rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-xl", isEditing && "opacity-50 cursor-not-allowed grayscale")}>
        
        {/* Image Previews */}
        {uploadedImages.length > 0 && (
          <div className="p-4 bg-muted/20 border-b border-border flex flex-wrap gap-2 animate-in slide-in-from-bottom-2">
            {uploadedImages.map((img, idx) => (
              <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden group/thumb border border-border bg-card shadow-sm shrink-0">
                <img src={img.previewUrl} alt="preview" className="w-full h-full object-cover transition-transform group-hover/thumb:scale-110" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                  <button type="button" onClick={() => openPreviewLightbox(idx)} className="p-1 bg-white/20 rounded-lg hover:bg-white/40 text-white transition-colors"><Search className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => dispatch({ type: 'REMOVE_UPLOADED_IMAGE', payload: idx })} className="p-1 bg-destructive/80 rounded-lg hover:bg-destructive text-white transition-colors"><X className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
            {uploadedImages.length < 5 && (
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-20 rounded-xl border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all bg-card/50"
              >
                <Plus className="h-5 w-5 mb-1" />
                <span className="text-[9px] font-bold uppercase">Add</span>
              </button>
            )}
          </div>
        )}

        {/* Reply */}
        {state.replyingTo && (
          <div className="p-3 bg-muted/40 border-b border-border flex items-center justify-between animate-in slide-in-from-bottom-1">
            <div className="flex items-center gap-3 min-w-0">
              <CornerDownRight className="h-4 w-4 text-primary" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Replying to {state.users.find(u => u.id === state.replyingTo?.senderId)?.name}</p>
                <p className="text-xs text-muted-foreground truncate italic">{state.replyingTo.content}</p>
              </div>
            </div>
            <button onClick={() => dispatch({ type: 'SET_REPLYING_TO', payload: null })} className="p-1 hover:bg-muted rounded-full transition-colors"><X className="h-3.5 w-3.5" /></button>
          </div>
        )}
        
        <form onSubmit={handleSendMessage} className="flex flex-col">
          <textarea
            ref={textareaRef}
            disabled={isEditing}
            onPaste={handlePaste}
            placeholder={isEditing ? "Finish editing the message above first" : `Message ${activeConversation?.name}...`}
            className="w-full p-4 bg-transparent outline-none resize-none min-h-[56px] max-h-[160px] text-sm text-foreground placeholder:text-muted-foreground/60"
            rows={1}
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (showMentions) {
                if (e.key === 'ArrowDown') { e.preventDefault(); setHighlightedIndex(i => (i + 1) % filteredMembers.length); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlightedIndex(i => (i - 1 + filteredMembers.length) % filteredMembers.length); }
                else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); selectMember(filteredMembers[highlightedIndex]); }
                else if (e.key === 'Escape') { e.preventDefault(); setShowMentions(false); }
              } else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
            }}
          />
          <div className="px-4 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button type="button" disabled={isEditing} className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all" onClick={() => fileInputRef.current?.click()}><Paperclip className="h-4 w-4" /></button>
              <button type="button" disabled={isEditing} className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all"><Smile className="h-4 w-4" /></button>
              <input type="file" multiple accept="image/*" ref={fileInputRef} className="hidden" onChange={(e) => {
                if (e.target.files) processFiles(e.target.files);
              }} />
            </div>
            <button 
              type="submit" 
              disabled={(!inputText.trim() && uploadedImages.length === 0) || isEditing}
              className={cn('p-2 rounded-xl transition-all flex items-center gap-2 px-5 shadow-lg', (inputText.trim() || uploadedImages.length > 0) && !isEditing ? 'bg-primary text-white hover:bg-primary/90 hover:scale-105' : 'bg-muted text-muted-foreground cursor-not-allowed')}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest">Send</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MessageInput;
