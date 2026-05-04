"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import Avatar from '../ui/Avatar';
import { X, Mail, Phone, MapPin, Building, Calendar, FileIcon, UserPlus, Crown, ChevronRight, Download, MoreVertical, Trash2, ShieldCheck, ShieldAlert, LogOut, Edit } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const RightPanel: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState<'members' | 'files'>('members');
  const conversation = state.activeConversation;

  if (!conversation) return null;

  const handleClose = () => dispatch({ type: 'TOGGLE_RIGHT_PANEL', payload: false });
  const isGroup = conversation.type === 'group';

  // Permission helpers
  const group = isGroup ? state.groups.find(g => g.id === conversation.id) : null;
  const isAdmin = (uid: string) => group?.admins.includes(uid) || state.currentUser?.role === 'admin';
  const isMeAdmin = state.currentUser ? isAdmin(state.currentUser.id) : false;

  const handleRemoveMember = (userId: string, userName: string) => {
    dispatch({
      type: 'OPEN_MODAL',
      payload: {
        type: 'confirm',
        data: {
          title: 'Remove Member',
          confirmStyle: 'danger',
          body: `Are you sure you want to remove ${userName} from ${group?.name}? They will lose access to all messages and files.`,
          confirmLabel: 'Remove Member',
          onConfirm: async () => {
            dispatch({
              type: 'REMOVE_GROUP_MEMBER',
              payload: {
                groupId: group!.id,
                userId,
                systemMessage: {
                  id: `sys${Date.now()}`,
                  senderId: 'system',
                  content: `${state.currentUser?.name} removed ${userName} from the group`,
                  timestamp: new Date().toISOString(),
                  type: 'text',
                  reactions: []
                }
              }
            });
            dispatch({ type: 'ADD_TOAST', payload: { message: `✅ ${userName} removed from the group`, type: 'success' } });
          }
        }
      }
    });
  };

  const handleLeaveGroup = () => {
    dispatch({
      type: 'OPEN_MODAL',
      payload: {
        type: 'confirm',
        data: {
          title: 'Leave Group',
          confirmStyle: 'danger',
          body: `Are you sure you want to leave ${group?.name}?`,
          confirmLabel: 'Leave Group',
          onConfirm: async () => {
            dispatch({
              type: 'REMOVE_GROUP_MEMBER',
              payload: {
                groupId: group!.id,
                userId: state.currentUser!.id,
                systemMessage: {
                  id: `sys${Date.now()}`,
                  senderId: 'system',
                  content: `${state.currentUser?.name} has left the group`,
                  timestamp: new Date().toISOString(),
                  type: 'text',
                  reactions: []
                }
              }
            });
            dispatch({ type: 'ADD_TOAST', payload: { message: `You have left ${group?.name}`, type: 'info' } });
          }
        }
      }
    });
  };

  if (conversation.type === 'dm') {
    const userId = conversation.id.split('_').find(id => id !== state.currentUser?.id);
    const user = state.users.find(u => u.id === userId);

    return (
      <div className="w-[320px] border-l bg-card text-card-foreground h-full flex flex-col shrink-0 animate-in slide-in-from-right duration-300 z-[var(--z-right-panel)]">
        <div className="h-14 border-b flex items-center justify-between px-6">
          <h3 className="font-bold text-sm">User Profile</h3>
          <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
          <Avatar name={user?.name || ''} src={user?.avatar} size="xl" status={user?.status} showStatus className={!user?.isActive ? 'grayscale' : ''} />
          <h2 className="mt-4 text-xl font-bold font-headline text-foreground">{user?.name}</h2>
          {!user?.isActive ? (
             <Badge variant="secondary" className="mt-2 bg-muted text-muted-foreground uppercase tracking-widest text-[9px] font-bold">DEACTIVATED</Badge>
          ) : (
             <Badge variant="secondary" className="mt-2 bg-secondary/10 text-secondary border-none uppercase tracking-tighter">{user?.role}</Badge>
          )}
          
          <div className="w-full mt-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Building className="h-4 w-4" /></div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Department</p>
                <p className="text-sm font-bold text-foreground">{user?.department}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Mail className="h-4 w-4" /></div>
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Work Email</p>
                <p className="text-sm font-bold text-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg text-muted-foreground"><Calendar className="h-4 w-4" /></div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Joined</p>
                <p className="text-sm font-bold text-foreground">{format(new Date(user?.createdAt || ''), 'MMM dd, yyyy')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    const members = state.users.filter(u => group?.members.includes(u.id));

    return (
      <div className="w-[320px] border-l bg-card text-card-foreground h-full flex flex-col shrink-0 animate-in slide-in-from-right duration-300 z-[var(--z-right-panel)]">
        <div className="h-14 border-b flex items-center justify-between px-6 bg-card/50">
          <h3 className="font-bold text-sm">Group Info</h3>
          <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6 flex flex-col items-center text-center border-b border-border bg-muted/5">
            <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-secondary/20 relative">
              {group?.name[0]}
              {isMeAdmin && (
                <button 
                  onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'editGroup', data: { group } } })}
                  className="absolute -bottom-1 -right-1 p-1.5 bg-card border border-border rounded-lg shadow-md hover:text-primary transition-all"
                >
                  <Edit className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <h2 className="mt-4 text-lg font-bold font-headline text-foreground">{group?.name}</h2>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed px-4">{group?.description || 'No description provided.'}</p>
          </div>

          <div className="flex border-b border-border">
            <button 
              onClick={() => setActiveTab('members')}
              className={cn("flex-1 py-3 text-[10px] font-bold tracking-widest relative", activeTab === 'members' ? "text-primary" : "text-muted-foreground")}
            >
              MEMBERS
              {activeTab === 'members' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
            </button>
            <button 
              onClick={() => setActiveTab('files')}
              className={cn("flex-1 py-3 text-[10px] font-bold tracking-widest relative", activeTab === 'files' ? "text-primary" : "text-muted-foreground")}
            >
              SHARED MEDIA
              {activeTab === 'files' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary" />}
            </button>
          </div>

          <div className="p-4">
            {activeTab === 'members' ? (
              <div className="space-y-4">
                {isMeAdmin && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start gap-2 h-9 border-dashed border-primary/50 text-primary hover:bg-primary/5 rounded-xl font-bold text-xs"
                    onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'addMember', data: { group } } })}
                  >
                    <UserPlus className="h-4 w-4" /> Add Team Member
                  </Button>
                )}

                <div className="space-y-2">
                  {members.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-xl group transition-all">
                      <div className="flex items-center gap-3">
                        <Avatar name={member.name} src={member.avatar} size="sm" status={member.status} showStatus />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate text-foreground">{member.name}</p>
                          {group?.admins.includes(member.id) && (
                            <div className="flex items-center gap-1 text-[9px] text-orange-600 font-bold uppercase tracking-tighter">
                              <Crown className="h-2.5 w-2.5" />
                              <span>Admin</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {isMeAdmin && member.id !== state.currentUser?.id && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1 hover:bg-muted rounded-lg text-muted-foreground"><MoreVertical className="h-3.5 w-3.5" /></button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border min-w-[160px] rounded-xl shadow-xl z-[var(--z-dropdown)]">
                            {!group?.admins.includes(member.id) ? (
                              <DropdownMenuItem 
                                className="gap-2 py-2 font-medium cursor-pointer"
                                onClick={() => dispatch({ type: 'PROMOTE_TO_ADMIN', payload: { groupId: group!.id, userId: member.id } })}
                              >
                                <ShieldCheck className="h-4 w-4 text-secondary" /> Make Group Admin
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem 
                                className="gap-2 py-2 font-medium cursor-pointer"
                                onClick={() => dispatch({ type: 'DEMOTE_FROM_ADMIN', payload: { groupId: group!.id, userId: member.id } })}
                              >
                                <ShieldAlert className="h-4 w-4 text-muted-foreground" /> Remove Admin Role
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem 
                              className="gap-2 py-2 text-destructive font-medium cursor-pointer focus:bg-destructive/10"
                              onClick={() => handleRemoveMember(member.id, member.name)}
                            >
                              <Trash2 className="h-4 w-4" /> Remove from Group
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  ))}
                </div>

                {group?.createdBy !== state.currentUser?.id && (
                  <Button 
                    variant="ghost" 
                    className="w-full text-destructive hover:bg-destructive/10 font-bold text-xs gap-2 rounded-xl mt-6"
                    onClick={handleLeaveGroup}
                  >
                    <LogOut className="h-4 w-4" /> Leave Group
                  </Button>
                )}
                
                {state.currentUser?.role === 'admin' && (
                  <Button 
                    variant="outline" 
                    className="w-full border-destructive/20 text-destructive hover:bg-destructive/5 font-bold text-xs gap-2 rounded-xl mt-2"
                    onClick={() => {
                      dispatch({
                        type: 'OPEN_MODAL',
                        payload: {
                          type: 'confirm',
                          data: {
                            title: 'Delete Group',
                            confirmStyle: 'danger',
                            body: `WARNING: This will permanently delete ${group?.name} and all its messages for everyone. This cannot be undone.`,
                            confirmLabel: 'Delete Permanently',
                            onConfirm: async () => {
                              dispatch({ type: 'DELETE_GROUP', payload: group!.id });
                              dispatch({ type: 'ADD_TOAST', payload: { message: `🗑 Group deleted permanently`, type: 'info' } });
                            }
                          }
                        }
                      });
                    }}
                  >
                    <Trash2 className="h-4 w-4" /> Delete Group
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                 {/* Shared Files mock */}
                 <p className="text-xs text-muted-foreground text-center py-12">No files shared yet in this group.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
};

export default RightPanel;