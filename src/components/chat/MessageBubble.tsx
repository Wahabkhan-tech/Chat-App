"use client";

import React from 'react';
import { Message } from '@/mock/messages';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import Avatar from '../ui/Avatar';
import FileCard from '../ui/FileCard';
import { format } from 'date-fns';

interface MessageBubbleProps {
  message: Message;
  isFirstInGroup: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isFirstInGroup }) => {
  const { state } = useAppContext();
  const isMe = message.senderId === state.currentUser?.id;
  const sender = state.users.find(u => u.id === message.senderId);

  return (
    <div className={cn('flex gap-3', isMe ? 'justify-end' : 'justify-start', !isFirstInGroup && 'mt-1')}>
      {!isMe && (
        <div className="w-8 shrink-0">
          {isFirstInGroup && <Avatar name={sender?.name || ''} src={sender?.avatar} size="sm" />}
        </div>
      )}
      
      <div className={cn('flex flex-col max-w-[70%]', isMe ? 'items-end' : 'items-start')}>
        {isFirstInGroup && !isMe && state.activeConversation?.type === 'group' && (
          <span className="text-[10px] font-bold text-primary mb-1 uppercase tracking-wider">{sender?.name}</span>
        )}
        
        <div className={cn(
          'p-3 px-4 shadow-sm border',
          isMe 
            ? 'bg-primary text-primary-foreground border-primary rounded-2xl rounded-tr-none' 
            : 'bg-card text-card-foreground border-border rounded-2xl rounded-tl-none'
        )}>
          {message.type === 'text' ? (
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          ) : (
            <FileCard 
              name={message.content} 
              type={message.fileType!} 
              size={message.fileSize!} 
              previewUrl={message.fileType === 'image' ? 'https://picsum.photos/seed/mawbyimg/400/300' : undefined}
              className="border-none bg-transparent p-0 shadow-none"
            />
          )}
          
          {message.reactions.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {message.reactions.map((r, i) => (
                <div key={i} className="bg-muted px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1 border border-border shadow-xs">
                  <span>{r.emoji}</span>
                  <span className="font-bold text-muted-foreground">{r.users.length}</span>
                </div>
              ))}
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