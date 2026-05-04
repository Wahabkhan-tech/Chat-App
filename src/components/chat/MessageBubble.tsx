"use client";

import React from 'react';
import { Message } from '@/mock/messages';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import Avatar from '../ui/Avatar';
import FileCard from '../ui/FileCard';
import { format } from 'date-fns';
import { Reply, Forward, SmilePlus } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface MessageBubbleProps {
  message: Message;
  isFirstInGroup: boolean;
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '✅'];

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isFirstInGroup }) => {
  const { state, dispatch } = useAppContext();
  const isMe = message.senderId === state.currentUser?.id;
  const sender = state.users.find(u => u.id === message.senderId);
  
  const activeConversationId = state.activeConversation?.id || '';
  const repliedMessage = message.replyTo ? 
    state.messages[activeConversationId]?.find(m => m.id === message.replyTo) : null;
  const repliedSender = repliedMessage ? state.users.find(u => u.id === repliedMessage.senderId) : null;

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

  return (
    <div className={cn('flex gap-3 group/msg', isMe ? 'justify-end' : 'justify-start', !isFirstInGroup && 'mt-1')}>
      {!isMe && (
        <div className="w-8 shrink-0">
          {isFirstInGroup && <Avatar name={sender?.name || ''} src={sender?.avatar} size="sm" />}
        </div>
      )}
      
      <div className={cn('flex flex-col max-w-[70%]', isMe ? 'items-end' : 'items-start')}>
        {isFirstInGroup && !isMe && state.activeConversation?.type === 'group' && (
          <span className="text-[10px] font-bold text-primary mb-1 uppercase tracking-wider">{sender?.name}</span>
        )}

        {/* Action Buttons (Floating) */}
        <div className={cn(
          "flex items-center gap-1 mb-1 opacity-0 group-hover/msg:opacity-100 transition-opacity",
          isMe ? "flex-row-reverse" : "flex-row"
        )}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                onClick={() => dispatch({ type: 'SET_REPLYING_TO', payload: message })}
                className="p-1.5 hover:bg-muted rounded-full text-muted-foreground hover:text-primary transition-all"
              >
                <Reply className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Reply</TooltipContent>
          </Tooltip>
          
          <Popover>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <button className="p-1.5 hover:bg-muted rounded-full text-muted-foreground hover:text-secondary transition-all">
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
                onClick={() => dispatch({ type: 'SET_FORWARDING_MESSAGE', payload: message })}
                className="p-1.5 hover:bg-muted rounded-full text-muted-foreground hover:text-accent transition-all"
              >
                <Forward className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Forward</TooltipContent>
          </Tooltip>
        </div>

        {/* Replying To Preview */}
        {repliedMessage && (
          <div className={cn(
            "p-2 px-3 mb-1 border-l-4 rounded-lg bg-muted/30 text-xs text-muted-foreground italic",
            isMe ? "border-primary/50 text-right" : "border-accent/50 text-left"
          )}>
            <p className="font-bold text-[10px] uppercase not-italic mb-1">{repliedSender?.name}</p>
            <p className="truncate max-w-[200px]">{repliedMessage.content}</p>
          </div>
        )}
        
        <div 
          onClick={() => {
            if (message.fileType === 'image') {
              dispatch({ type: 'OPEN_LIGHTBOX', payload: { items: [{ id: message.id, url: `https://picsum.photos/seed/${message.id}/800/600`, fileName: message.content, timestamp: message.timestamp, senderId: message.senderId }], index: 0 } });
            }
          }}
          className={cn(
            'p-3 px-4 shadow-sm border relative cursor-default',
            isMe 
              ? 'bg-primary text-primary-foreground border-primary rounded-2xl rounded-tr-none' 
              : 'bg-card text-card-foreground border-border rounded-2xl rounded-tl-none',
            message.fileType === 'image' && 'cursor-pointer hover:brightness-95'
          )}
        >
          {message.type === 'text' ? (
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          ) : (
            <FileCard 
              name={message.content} 
              type={message.fileType!} 
              size={message.fileSize!} 
              previewUrl={message.fileType === 'image' ? `https://picsum.photos/seed/${message.id}/400/300` : undefined}
              className="border-none bg-transparent p-0 shadow-none text-inherit pointer-events-none"
            />
          )}
          
          {message.reactions.length > 0 && (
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
        
        <p className="text-[10px] text-muted-foreground mt-1 px-1">
          {format(new Date(message.timestamp), 'h:mm a')}
          {isMe && <span className="ml-2">✓✓</span>}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;
