
"use client";

import React from 'react';
import { useAppContext } from '@/context/AppContext';
import Avatar from '../ui/Avatar';
import { X, Mail, Phone, MapPin, Building, Calendar, FileIcon, UserPlus, Crown, ChevronRight, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const RightPanel: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const conversation = state.activeConversation;

  if (!conversation) return null;

  const handleClose = () => dispatch({ type: 'TOGGLE_RIGHT_PANEL', payload: false });

  // Mock shared files for this conversation
  const sharedFiles = state.sharedFiles.filter(f => f.conversationId === conversation.id);

  if (conversation.type === 'dm') {
    const userId = conversation.id.split('_').find(id => id !== state.currentUser?.id);
    const user = state.users.find(u => u.id === userId);

    return (
      <div className="w-[300px] border-l bg-card text-card-foreground h-full flex flex-col shrink-0 animate-in slide-in-from-right">
        <div className="h-16 border-b flex items-center justify-between px-4">
          <h3 className="font-bold text-sm">User Info</h3>
          <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
          <Avatar name={user?.name || ''} src={user?.avatar} size="xl" status={user?.status} showStatus />
          <h2 className="mt-4 text-xl font-bold font-headline text-foreground">{user?.name}</h2>
          <Badge variant="secondary" className="mt-2 bg-secondary/10 text-secondary border-none uppercase tracking-tighter">{user?.role}</Badge>
          
          <div className="w-full mt-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Building className="h-4 w-4" /></div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Department</p>
                <p className="text-sm font-medium text-foreground">{user?.department}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Mail className="h-4 w-4" /></div>
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Work Email</p>
                <p className="text-sm font-medium text-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Calendar className="h-4 w-4" /></div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Joined</p>
                <p className="text-sm font-medium text-foreground">{format(new Date(user?.createdAt || ''), 'MMM dd, yyyy')}</p>
              </div>
            </div>
          </div>

          <div className="w-full mt-8">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Shared Files</h4>
              <button className="text-[10px] text-primary font-bold hover:underline">VIEW ALL</button>
            </div>
            <div className="space-y-3">
              {sharedFiles.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4 bg-muted/30 rounded-lg">No files shared yet</p>
              ) : (
                sharedFiles.map(file => (
                  <div key={file.id} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-all group cursor-pointer">
                    <div className="p-2 bg-muted rounded group-hover:bg-card"><FileIcon className="h-4 w-4 text-primary" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate text-foreground">{file.name}</p>
                      <p className="text-[10px] text-muted-foreground">{file.size}</p>
                    </div>
                    <Download className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    const group = state.groups.find(g => g.id === conversation.id);
    const members = state.users.filter(u => group?.members.includes(u.id));

    return (
      <div className="w-[300px] border-l bg-card text-card-foreground h-full flex flex-col shrink-0 animate-in slide-in-from-right">
        <div className="h-16 border-b flex items-center justify-between px-4">
          <h3 className="font-bold text-sm">Group Details</h3>
          <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col items-center text-center">
            <div className="h-20 w-20 rounded-2xl bg-secondary flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-secondary/20">
              {group?.name[0]}
            </div>
            <h2 className="mt-4 text-xl font-bold font-headline text-foreground">{group?.name}</h2>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{group?.description}</p>
          </div>

          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Members ({members.length})</h4>
              <button className="text-[10px] text-primary font-bold hover:underline">MANAGE</button>
            </div>
            <div className="space-y-3">
              {members.map(member => (
                <div key={member.id} className="flex items-center justify-between p-1 hover:bg-muted rounded-lg group">
                  <div className="flex items-center gap-3">
                    <Avatar name={member.name} src={member.avatar} size="sm" status={member.status} showStatus />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-foreground">{member.name}</p>
                      {group?.adminId === member.id && (
                        <div className="flex items-center gap-1 text-[10px] text-yellow-600 font-bold">
                          <Crown className="h-2.5 w-2.5" />
                          <span>Admin</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
                </div>
              ))}
              <button className="w-full mt-4 flex items-center justify-center gap-2 p-2 rounded-xl border border-dashed border-border text-xs font-bold text-muted-foreground hover:text-primary hover:border-primary transition-all">
                <UserPlus className="h-4 w-4" />
                <span>Add Members</span>
              </button>
            </div>
          </div>

          <div className="mt-8">
             <div className="flex justify-between items-center mb-4">
              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Shared Content</h4>
            </div>
            <div className="space-y-3">
              {sharedFiles.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4 bg-muted/30 rounded-lg">No content shared yet</p>
              ) : (
                sharedFiles.map(file => (
                   <div key={file.id} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-all group cursor-pointer">
                    <div className="p-2 bg-muted rounded group-hover:bg-card"><FileIcon className="h-4 w-4 text-accent" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate text-foreground">{file.name}</p>
                      <p className="text-[10px] text-muted-foreground">{file.size}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
};

export default RightPanel;
