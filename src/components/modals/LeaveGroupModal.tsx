
"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import Modal from '../ui/Modal';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Loader2, LogOut, ChevronRight } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Avatar from '../ui/Avatar';

const LeaveGroupModal: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [newAdminId, setNewAdminId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const group = state.modalData?.group;
  const isOpen = state.activeModal === 'leaveGroup';

  if (!isOpen || !group) return null;

  const isLastAdmin = group.admins.length === 1 && group.admins[0] === state.currentUser?.id;
  const eligibleMembers = state.users.filter(u => 
    group.members.includes(u.id) && u.id !== state.currentUser?.id
  );

  const handleClose = () => {
    setNewAdminId('');
    setIsLoading(false);
    dispatch({ type: 'CLOSE_MODAL' });
  };

  const handleLeave = async () => {
    if (isLastAdmin && !newAdminId) return;

    setIsLoading(true);
    
    // 1. If last admin, promote new admin first
    if (isLastAdmin) {
      const newAdmin = state.users.find(u => u.id === newAdminId);
      dispatch({
        type: 'PROMOTE_TO_ADMIN',
        payload: {
          groupId: group.id,
          userId: newAdminId,
          systemMessage: {
            id: `sys-p-${Date.now()}`,
            senderId: 'system',
            content: `${newAdmin?.name} has been appointed as admin by ${state.currentUser?.name}`,
            timestamp: new Date().toISOString(),
            type: 'text',
            reactions: []
          }
        }
      });
    }

    // 2. Leave group
    setTimeout(() => {
      dispatch({
        type: 'REMOVE_GROUP_MEMBER',
        payload: {
          groupId: group.id,
          userId: state.currentUser!.id,
          systemMessage: {
            id: `sys-l-${Date.now()}`,
            senderId: 'system',
            content: `${state.currentUser?.name} has left the group`,
            timestamp: new Date().toISOString(),
            type: 'text',
            reactions: []
          }
        }
      });
      
      dispatch({ type: 'ADD_TOAST', payload: { message: `🚪 You left ${group.name}`, type: 'info' } });
      handleClose();
    }, 600);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Leave Group">
      <div className="p-6 pt-2 space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
             <LogOut className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Leave "{group.name}"?</h3>
            <p className="text-sm text-muted-foreground mt-1">You will no longer receive messages or see this group in your sidebar.</p>
          </div>
        </div>

        {isLastAdmin && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex gap-3">
              <ShieldAlert className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-orange-800">Admin Reassignment Required</h4>
                <p className="text-xs text-orange-700 mt-1 leading-relaxed">
                  You are currently the only admin. Please appoint a successor before leaving to ensure the group remains manageable.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Select value={newAdminId} onValueChange={setNewAdminId}>
                <SelectTrigger className="w-full bg-white border-orange-200 h-12 rounded-xl">
                  <SelectValue placeholder="Select a new admin..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {eligibleMembers.map(m => (
                    <SelectItem key={m.id} value={m.id}>
                      <div className="flex items-center gap-2">
                        <Avatar name={m.name} src={m.avatar} size="sm" />
                        <span className="font-medium">{m.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                  {eligibleMembers.length === 0 && (
                    <div className="p-4 text-center text-xs text-muted-foreground italic">No other members available</div>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button variant="ghost" className="flex-1 rounded-xl font-bold h-11" onClick={handleClose}>Cancel</Button>
          <Button 
            variant="destructive" 
            className="flex-1 rounded-xl font-bold h-11 shadow-lg shadow-destructive/20 gap-2"
            disabled={isLoading || (isLastAdmin && !newAdminId)}
            onClick={handleLeave}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Leave Group <ChevronRight className="h-4 w-4" /></>}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default LeaveGroupModal;
