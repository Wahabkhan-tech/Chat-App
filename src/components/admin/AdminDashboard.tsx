
"use client";

import React, { useState, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import KPICard from '../ui/KPICard';
import { Users, Shield, MessageCircle, Activity, UserPlus, Users2, MoreVertical, Edit2, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Avatar from '../ui/Avatar';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { User } from '@/mock/users';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import EditUserModal from '../modals/EditUserModal';

interface AdminDashboardProps {
  onCreateUser: () => void;
  onCreateGroup: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onCreateUser, onCreateGroup }) => {
  const { state, dispatch } = useAppContext();
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  const totalUsers = state.users.length;
  const totalAdmins = state.users.filter(u => u.role === 'admin').length;
  const onlineUsers = state.users.filter(u => u.status === 'online').length;
  const totalGroups = state.groups.length;

  const handleDeleteUser = useCallback(() => {
    if (userToDelete) {
      const deletedName = userToDelete.name;
      const id = userToDelete.id;
      dispatch({ type: 'DELETE_USER', payload: id });
      toast({
        title: "User Deactivated",
        description: `${deletedName} has been removed from the workspace.`,
      });
      // Explicitly clear state to prevent UI lock
      setUserToDelete(null);
    }
  }, [userToDelete, dispatch]);

  const handleCloseEditModal = useCallback((open: boolean) => {
    if (!open) {
      setUserToEdit(null);
    }
  }, []);

  const handleCloseDeleteDialog = useCallback((open: boolean) => {
    if (!open) {
      setUserToDelete(null);
    }
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-background p-8 scrollbar-hide">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-headline text-foreground tracking-tight">Admin Workspace</h1>
            <p className="text-muted-foreground mt-1 text-sm font-medium uppercase tracking-wider opacity-70">Workspace Analytics & Member Management</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 border-primary text-primary hover:bg-primary/5 rounded-xl font-bold" onClick={onCreateGroup}>
              <Users2 className="h-4 w-4" />
              <span>Create Group</span>
            </Button>
            <Button className="gap-2 bg-primary text-white hover:bg-primary/90 rounded-xl font-bold shadow-md shadow-primary/20" onClick={onCreateUser}>
              <UserPlus className="h-4 w-4" />
              <span>Add Member</span>
            </Button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard title="Total Members" value={totalUsers} icon={Users} color="text-primary" />
          <KPICard title="System Admins" value={totalAdmins} icon={Shield} color="text-secondary" />
          <KPICard title="Workspace Groups" value={totalGroups} icon={MessageCircle} color="text-accent" />
          <KPICard title="Online Now" value={onlineUsers} icon={Activity} color="text-green-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Users Table */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-border flex justify-between items-center bg-card/50">
              <h2 className="text-lg font-bold font-headline text-foreground">Team Directory</h2>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/30 text-left">
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Member</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Department</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Role</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {state.users.map(user => (
                    <tr key={user.id} className="hover:bg-muted/20 transition-all group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} src={user.avatar} size="sm" />
                          <div>
                            <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-medium">{user.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className={cn('text-[10px] font-bold tracking-wider', user.role === 'admin' ? 'bg-primary/10 text-primary border-none' : 'bg-muted/50 text-muted-foreground border-none')}>
                          {user.role.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className={cn('h-2 w-2 rounded-full ring-2 ring-background', user.status === 'online' ? 'bg-green-500' : 'bg-gray-300')} />
                          <span className="text-xs text-foreground font-medium capitalize">{user.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-2 hover:bg-muted rounded-xl transition-all"><MoreVertical className="h-4 w-4 text-muted-foreground" /></button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border min-w-[160px] rounded-xl shadow-xl">
                            <DropdownMenuItem className="gap-2 py-2.5 font-medium cursor-pointer" onClick={() => setUserToEdit(user)}>
                              <Edit2 className="h-4 w-4 text-primary" /> Edit Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-2 py-2.5 text-destructive font-medium cursor-pointer focus:bg-destructive/10" 
                              onClick={() => setUserToDelete(user)}
                              disabled={state.currentUser?.id === user.id}
                            >
                              <Trash2 className="h-4 w-4" /> Deactivate
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Groups List */}
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden h-fit flex flex-col">
            <div className="p-6 border-b border-border bg-card/50 flex justify-between items-center">
              <h2 className="text-lg font-bold font-headline text-foreground">Groups</h2>
              <Badge variant="outline" className="rounded-full px-2 py-0 text-[10px] font-bold border-primary text-primary">{totalGroups}</Badge>
            </div>
            <div className="p-4 space-y-3">
              {state.groups.map(group => (
                <div key={group.id} className="p-4 border border-border rounded-xl hover:border-primary transition-all group cursor-pointer bg-background/50 hover:bg-card">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center text-white font-bold shadow-sm group-hover:scale-105 transition-transform">
                        {group.name[0]}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-foreground truncate">{group.name}</h4>
                        <p className="text-[10px] text-muted-foreground font-bold mt-0.5 uppercase tracking-widest">{group.members.length} members</p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground group-hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                      onClick={() => {
                        dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: { type: 'group', id: group.id, name: group.name, avatar: group.avatar } });
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground line-clamp-2 leading-relaxed opacity-80">{group.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!userToDelete} onOpenChange={handleCloseDeleteDialog}>
        <AlertDialogContent className="rounded-2xl border-border bg-card shadow-2xl animate-in fade-in zoom-in-95">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold font-headline text-foreground">Deactivate Member?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed">
              This will immediately revoke access for <span className="font-bold text-primary">{userToDelete?.name}</span>. This action can be reversed by a system administrator later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-6 gap-2">
            <AlertDialogCancel className="rounded-xl border-border font-bold">Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90 rounded-xl px-6 font-bold shadow-md shadow-destructive/20" onClick={handleDeleteUser}>
              Confirm Deactivation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit User Modal */}
      <EditUserModal 
        user={userToEdit} 
        open={!!userToEdit} 
        onOpenChange={handleCloseEditModal} 
      />
    </div>
  );
};

export default AdminDashboard;
