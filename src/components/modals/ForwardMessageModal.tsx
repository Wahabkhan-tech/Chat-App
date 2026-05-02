
"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/context/AppContext';
import { Search, Forward } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from '@/hooks/use-toast';

interface ForwardMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ForwardMessageModal: React.FC<ForwardMessageModalProps> = ({ open, onOpenChange }) => {
  const { state, dispatch } = useAppContext();
  const [search, setSearch] = useState('');

  if (!state.forwardingMessage) return null;

  const handleForward = (targetId: string, targetName: string) => {
    const originalMessage = state.forwardingMessage!;
    const newMessage = {
      ...originalMessage,
      id: `m${Date.now()}`,
      timestamp: new Date().toISOString(),
      senderId: state.currentUser?.id || 'u1',
      reactions: [],
      replyTo: undefined,
      content: `[Forwarded]: ${originalMessage.content}`
    };

    dispatch({
      type: 'SEND_MESSAGE',
      payload: { conversationId: targetId, message: newMessage }
    });

    toast({
      title: "Message Forwarded",
      description: `Sent to ${targetName}`,
    });

    dispatch({ type: 'SET_FORWARDING_MESSAGE', payload: null });
  };

  const filteredUsers = state.users.filter(u => 
    u.id !== state.currentUser?.id && 
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredGroups = state.groups.filter(g => 
    g.members.includes(state.currentUser?.id || '') &&
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-headline flex items-center gap-2">
            <Forward className="h-6 w-6 text-primary" />
            Forward Message
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-muted/50 p-3 rounded-xl mb-6 border border-border">
            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Message Content</p>
            <p className="text-sm text-foreground italic truncate">{state.forwardingMessage.content}</p>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search people or groups..." 
              className="pl-10" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <ScrollArea className="h-64 pr-4">
            <div className="space-y-4">
              {filteredGroups.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Groups</h4>
                  <div className="space-y-1">
                    {filteredGroups.map(g => (
                      <div 
                        key={g.id} 
                        className="flex items-center justify-between p-2 hover:bg-muted rounded-xl transition-all group cursor-pointer"
                        onClick={() => handleForward(g.id, g.name)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center text-white font-bold">
                            {g.name[0]}
                          </div>
                          <span className="text-sm font-semibold">{g.name}</span>
                        </div>
                        <Button size="sm" variant="ghost" className="text-primary hover:bg-primary/10">Send</Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {filteredUsers.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">People</h4>
                  <div className="space-y-1">
                    {filteredUsers.map(u => {
                      const dmId = [state.currentUser?.id, u.id].sort().join('_');
                      return (
                        <div 
                          key={u.id} 
                          className="flex items-center justify-between p-2 hover:bg-muted rounded-xl transition-all group cursor-pointer"
                          onClick={() => handleForward(dmId, u.name)}
                        >
                          <div className="flex items-center gap-3">
                            <Avatar name={u.name} src={u.avatar} size="sm" />
                            <span className="text-sm font-semibold">{u.name}</span>
                          </div>
                          <Button size="sm" variant="ghost" className="text-primary hover:bg-primary/10">Send</Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ForwardMessageModal;
