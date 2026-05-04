
"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAppContext } from '@/context/AppContext';
import { Group } from '@/mock/groups';
import { toast } from '@/hooks/use-toast';
import Avatar from '../ui/Avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CreateGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ open, onOpenChange }) => {
  const { state, dispatch } = useAppContext();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [search, setSearch] = useState('');

  const toggleMember = (id: string) => {
    setSelectedMembers(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || selectedMembers.length === 0) return;

    const newGroup: Group = {
      id: `g${Date.now()}`,
      name,
      description,
      createdBy: state.currentUser?.id || 'u1',
      adminId: state.currentUser?.id || 'u1',
      members: [state.currentUser?.id || 'u1', ...selectedMembers],
      createdAt: new Date().toISOString(),
      avatar: null
    };

    dispatch({ type: 'CREATE_GROUP', payload: newGroup });
    
    // Add system message mock
    dispatch({
      type: 'SEND_MESSAGE',
      payload: {
        conversationId: newGroup.id,
        message: {
          id: `m${Date.now()}`,
          senderId: state.currentUser?.id || 'u1',
          content: `Group created by ${state.currentUser?.name}. Welcome to ${name}!`,
          timestamp: new Date().toISOString(),
          type: 'text',
          reactions: []
        }
      }
    });

    toast({
      title: "Group created",
      description: `The group '${name}' is now active.`,
    });

    setName('');
    setDescription('');
    setSelectedMembers([]);
    onOpenChange(false);
  };

  const filteredUsers = state.users.filter(u => 
    u.id !== state.currentUser?.id && 
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-headline">Create New Group</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="gname">Group Name</Label>
            <Input id="gname" placeholder="E.g. Engineering Squad" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gdesc">Description</Label>
            <Input id="gdesc" placeholder="What is this group about?" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          
          <div className="space-y-3">
            <Label>Select Members</Label>
            <Input 
              placeholder="Search members..." 
              className="mb-2 text-xs h-8" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <ScrollArea className="h-48 rounded-xl border p-2">
              <div className="space-y-1">
                {filteredUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between p-2 hover:bg-muted rounded-lg transition-all group">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} src={user.avatar} size="sm" />
                      <div>
                        <p className="text-sm font-semibold">{user.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{user.department}</p>
                      </div>
                    </div>
                    <Checkbox 
                      checked={selectedMembers.includes(user.id)}
                      onCheckedChange={() => toggleMember(user.id)}
                    />
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button 
              type="submit" 
              className="bg-primary hover:bg-primary/90 text-white"
              disabled={!name || selectedMembers.length === 0}
            >
              Create Group
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateGroupModal;
