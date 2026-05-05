
"use client";

import React, { useState } from 'react';
import { Message } from '@/mock/messages';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import Avatar from '../ui/Avatar';
import FileCard from '../ui/FileCard';
import { format } from 'date-fns';
import { Reply, Forward, SmilePlus, Edit2, Trash2, MoreHorizontal, Check, X, ShieldAlert, Ban } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface MessageBubbleProps {
  message: Message;
  isFirstInGroup: boolean;
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '✅'];

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isFirstInGroup }) => {
  const { state, dispatch } = useAppContext();
  const [editText, setEditText] = useState(message.content);
  const isMe = message.senderId === state.currentUser?.id;
  const isAdmin = state.currentUser?.role === 'admin';
  const sender = state.users.find(u => u.id === message.senderId);
  const isEditing = state.chatUI.editingMessageId === message.id;
  const isConfirmingDelete = state.chatUI.deleteConfirmMessageId === message.id;
  const isDeleted = message.isDeleted;
  const isHidden = message.hiddenFor?.includes(state.currentUser?.id || '');

  const activeConversationId = state.activeConversation?.id || '';
  const repliedMessage = message.replyTo ? 
    state.messages[activeConversationId]?.find(m => m.id === message.replyTo) : null;
  const repliedSender = repliedMessage ? state.users.find(u => u.id === repliedMessage.senderId) : null;

  if (isHidden) return null;

  const handleReaction = (emoji: string) => {
    dispatch({
      type: 'ADD_REACTION',
      payload: {
        conversationId: activeConversationId,
        messageId: message.id,
        emoji,
        userId: state.currentUser?.id || ''
      }
    });
  };

  const handleSaveEdit = () => {
    if (editText.trim() === '') return;
    if (editText.trim() === message.content) {
      dispatch({ type: 'SET_EDITING_MESSAGE', payload: null });
      return;
    }
    dispatch({
      type: 'EDIT_MESSAGE',
      payload: {
        conversationId: activeConversationId,
        messageId: message.id,
        newContent: editText.trim(),
        editedAt: new Date().toISOString()
      }
    });
    dispatch({ type: 'ADD_TOAST', payload: { message: '✅ Message updated', type: 'success' } });
  };

  const handleDelete = () => {
    dispatch({
      type: 'DELETE_MESSAGE',
      payload: {
        conversationId: activeConversationId,
        messageId: message.id,
        deletedBy: state.currentUser!.id,
        deletedAt: new Date().toISOString()
      }
    });
    
    if (isMe) {
      dispatch({ 
        type: 'ADD_TOAST', 
        payload: { 
          message: '🗑 Message deleted', 
          type: 'info' 
        } 
      });
      
      // Auto-undo logic simulation for toast can be handled by a global manager
    }
  };

  if (isDeleted) {
    return (
      <div className={cn('flex gap-3 mb-2', isMe ? 'justify-end' : 'justify-start')}>
        {!isMe && <div className="w-8 shrink-0" />}
        <div className={cn(
          "px-4 py-2 rounded-2xl border bg-muted/20 text-muted-foreground text-xs italic flex items-center gap-2 group/tomb",
          isMe ? "rounded-tr-none border-dashed" : "rounded-tl-none border-dashed"
        )}>
          {message.deletedBy === 'admin' ? <ShieldAlert className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
          {isMe ? 'You deleted this message' : 'This message was deleted'}
          {!isMe && (
            <button 
              onClick={() => dispatch({ type: 'HIDE_DELETED_MESSAGE', payload: { conversationId: activeConversationId, messageId: message.id, userId: state.currentUser!.id } })}
              className="ml-2 p-1 hover:bg-muted rounded-full opacity-0 group-hover/tomb:opacity-100 transition-opacity"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (isEditing) {
      return (
        <div className="space-y-2 min-w-[240px]">
          <Textarea 
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="text-sm bg-primary/5 border-2 border-primary focus-visible:ring-0 min-h-[60px]"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSaveEdit();
              } else if (e.key === 'Escape') {
                dispatch({ type: 'SET_EDITING_MESSAGE', payload: null });
              }
            }}
          />
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-muted-foreground">esc to cancel · enter to save</span>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => dispatch({ type: 'SET_EDITING_MESSAGE', payload: null })}>Cancel</Button>
              <Button size="sm" className="h-7 text-xs bg-primary hover:bg-primary/90" onClick={handleSaveEdit}>Save Changes</Button>
            </div>
          </div>
        </div>
      );
    }

    if (message.type === 'text') {
      // Basic mention highlighting
      const content = message.content.replace(/@\[(.*?)\]\((.*?)\)/g, '<span class="text-accent bg-accent/10 px-1 rounded font-medium cursor-pointer" data-user-id="$2">@$1</span>');
      return <p className="text-sm whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: content }} />;
    }

    return (
      <div className="group/file relative">
        <FileCard 
          name={message.content} 
          type={message.fileType!} 
          size={message.fileSize!} 
          previewUrl={message.fileType === 'image' ? `https://picsum.photos/seed/${message.id}/400/300` : undefined}
          className="border-none bg-transparent p-0 shadow-none text-inherit"
          showActionsInBubble
          messageId={message.id}
          onView={() => dispatch({ type: 'OPEN_LIGHTBOX', payload: { items: [{ id: message.id, url: `https://picsum.photos/seed/${message.id}/800/600`, fileName: message.content, timestamp: message.timestamp, senderId: message.senderId }], index: 0 } })}
        />
      </div>
    );
  };

  return (
    <div className={cn('flex gap-3 group/msg relative', isMe ? 'justify-end' : 'justify-start', !isFirstInGroup && 'mt-1')}>
      {!isMe && (
        <div className="w-8 shrink-0">
          {isFirstInGroup && <Avatar name={sender?.name || ''} src={sender?.avatar} size="sm" />}
        </div>
      )}
      
      <div className={cn('flex flex-col max-w-[70%]', isMe ? 'items-end' : 'items-start')}>
        {isFirstInGroup && !isMe && state.activeConversation?.type === 'group' && (
          <span className="text-[10px] font-bold text-primary mb-1 uppercase tracking-wider">{sender?.name}</span>
        )}

        {/* Action Toolbar */}
        {!isEditing && !isConfirmingDelete && (
          <div className={cn(
            "flex items-center gap-1 mb-1 opacity-0 group-hover/msg:opacity-100 transition-opacity bg-card border rounded-lg p-0.5 shadow-md z-10",
            isMe ? "mr-1" : "ml-1"
          )}>
            <Popover>
              <Tooltip>
                <TooltipTrigger asChild>
                  <PopoverTrigger asChild>
                    <button className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-secondary transition-all">
                      <SmilePlus className="h-3.5 w-3.5" />
                    </button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent side="top">React</TooltipContent>
              </Tooltip>
              <PopoverContent className="w-auto p-1 rounded-full flex gap-1 bg-card border shadow-xl" side="top">
                {EMOJIS.map(emoji => (
                  <button 
                    key={emoji} 
                    onClick={() => handleReaction(emoji)}
                    className="p-1.5 hover:bg-muted rounded-full text-lg transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </PopoverContent>
            </Popover>

            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  onClick={() => dispatch({ type: 'SET_REPLYING_TO', payload: message })}
                  className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-primary transition-all"
                >
                  <Reply className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">Reply</TooltipContent>
            </Tooltip>

            {(isMe || isAdmin) && message.type === 'text' && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => {
                      setEditText(message.content);
                      dispatch({ type: 'SET_EDITING_MESSAGE', payload: message.id });
                    }}
                    className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-primary transition-all"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">Edit</TooltipContent>
              </Tooltip>
            )}

            {(isMe || isAdmin) && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => dispatch({ type: 'SET_DELETE_CONFIRM', payload: message.id })}
                    className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-destructive transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">Delete</TooltipContent>
              </Tooltip>
            )}

            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <button className="p-1.5 hover:bg-muted rounded text-muted-foreground transition-all">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side="top">More</TooltipContent>
              </Tooltip>
              <DropdownMenuContent align={isMe ? "end" : "start"} className="bg-card min-w-[160px] rounded-xl z-[var(--z-dropdown)]">
                <DropdownMenuItem className="gap-2 py-2 font-medium" onClick={() => dispatch({ type: 'SET_FORWARDING_MESSAGE', payload: message })}>
                  <Forward className="h-4 w-4" /> Forward
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 py-2 font-medium" onClick={() => {
                  navigator.clipboard.writeText(message.content);
                  dispatch({ type: 'ADD_TOAST', payload: { message: 'Copied to clipboard!', type: 'success' } });
                }}>
                  <MoreHorizontal className="h-4 w-4" /> Copy Text
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* Delete Confirmation Popover */}
        {isConfirmingDelete && (
          <div className="mb-2 p-3 bg-card border-2 border-destructive/20 rounded-xl shadow-xl z-20 animate-in fade-in zoom-in-95 duration-100">
            <p className="text-xs font-bold mb-3">Delete this message? This cannot be undone.</p>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" className="h-7 text-xs flex-1" onClick={() => dispatch({ type: 'SET_DELETE_CONFIRM', payload: null })}>Cancel</Button>
              <Button size="sm" variant="destructive" className="h-7 text-xs flex-1" onClick={handleDelete}>Delete</Button>
            </div>
          </div>
        )}

        {/* Replying To Preview */}
        {repliedMessage && !isEditing && (
          <div className={cn(
            "p-2 px-3 mb-1 border-l-4 rounded-lg bg-muted/30 text-xs text-muted-foreground italic",
            isMe ? "border-primary/50 text-right" : "border-accent/50 text-left"
          )}>
            <p className="font-bold text-[10px] uppercase not-italic mb-1">{repliedSender?.name}</p>
            <p className="truncate max-w-[200px]">{repliedMessage.content}</p>
          </div>
        )}
        
        <div 
          className={cn(
            'p-3 px-4 shadow-sm border relative cursor-default transition-all',
            isMe 
              ? 'bg-primary text-primary-foreground border-primary rounded-2xl rounded-tr-none' 
              : 'bg-card text-card-foreground border-border rounded-2xl rounded-tl-none',
            isEditing && 'w-full shadow-lg ring-4 ring-primary/10'
          )}
        >
          {renderContent()}
          
          {message.reactions.length > 0 && !isEditing && (
            <div className={cn(
              "flex flex-wrap gap-1 mt-2",
              isMe ? "justify-end" : "justify-start"
            )}>
              {message.reactions.map((r, i) => {
                const hasReacted = r.users.includes(state.currentUser?.id || '');
                return (
                  <button 
                    key={i} 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReaction(r.emoji);
                    }}
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1 border transition-all",
                      hasReacted 
                        ? "bg-primary/20 border-primary text-primary font-bold" 
                        : "bg-muted border-border text-muted-foreground hover:border-primary/50"
                    )}
                  >
                    <span>{r.emoji}</span>
                    <span>{r.users.length}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        
        {!isEditing && (
          <p className="text-[10px] text-muted-foreground mt-1 px-1 flex items-center gap-1">
            {format(new Date(message.timestamp), 'h:mm a')}
            {message.editedAt && <span className="opacity-60">· edited</span>}
            {isMe && <span className="ml-1">✓✓</span>}
          </p>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
