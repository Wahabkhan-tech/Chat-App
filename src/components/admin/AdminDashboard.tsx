"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import KPICard from '../ui/KPICard';
import { Users, Shield, MessageCircle, Activity, UserPlus, Users2, MoreVertical, Edit2, Ban, CheckCircle, Eye, ShieldCheck, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Avatar from '../ui/Avatar';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { User } from '@/mock/users';
import { Input } from '@/components/ui/input';

const AdminDashboard: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [userSearch, setUserSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'groups'>('users');

  const totalUsers = state.users.filter(u => u.isActive).length;
  const totalAdmins = state.users.filter(u => u.role === 'admin' && u.isActive).length;
  const onlineUsers = state.users.filter(u => u.status === 'online' && u.isActive).length;
  const totalGroups = state.groups.length;

  const filteredUsers = state.users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  ).sort((a, b) => (a.isActive === b.isActive) ? 0 : a.isActive ? -1 : 1);

  const handleDeactivate = (user: User) => {
    dispatch({
      type: 'OPEN_MODAL',
      payload: {
        type: 'confirm',
        data: {
          title: 'Deactivate User',
          confirmStyle: 'danger',
          requireName: user.name,
          body: `Deactivating ${user.name} will prevent them from logging in and remove them from all groups. This can be reversed later.`,
          confirmLabel: 'Deactivate Account',
          onConfirm: async () => {
            dispatch({ type: 'DEACTIVATE_USER', payload: user.id });
            dispatch({ type: 'ADD_TOAST', payload: { message: `🔴 ${user.name} has been deactivated`, type: 'info' } });
          }
        }
      }
    });
  };

  const handleReactivate = (user: User) => {
    dispatch({ type: 'REACTIVATE_USER', payload: user.id });
    dispatch({ type: 'ADD_TOAST', payload: { message: `🟢 ${user.name} has been reactivated`, type: 'success' } });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background p-8 scrollbar-hide animate-in fade-in duration-500">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-headline text-foreground tracking-tight">Workspace Admin</h1>
            <p className="text-muted-foreground mt-1 text-sm font-medium uppercase tracking-wider opacity-70">Member Directory & System Analytics</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 border-border hover:bg-muted rounded-xl font-bold h-11" onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'createGroup' } })}>
              <Users2 className="h-4 w-4" />
              <span>Create Group</span>
            </Button>
            <Button className="gap-2 bg-primary text-white hover:bg-primary/90 rounded-xl font-bold h-11 shadow-lg shadow-primary/20" onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'createUser' } })}>
              <UserPlus className="h-4 w-4" />
              <span>Add Member</span>
            </Button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard title="Active Members" value={totalUsers} icon={Users} color="text-primary" />
          <KPICard title="System Admins" value={totalAdmins} icon={Shield} color="text-secondary" />
          <KPICard title="Workspace Groups" value={totalGroups} icon={MessageCircle} color="text-accent" />
          <KPICard title="Online Now" value={onlineUsers} icon={Activity} color="text-green-500" />
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          <div className="p-6 border-b border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card/50">
            <div className="flex gap-1 bg-muted p-1 rounded-xl">
              <button 
                onClick={() => setActiveTab('users')}
                className={cn("px-4 py-2 text-xs font-bold rounded-lg transition-all", activeTab === 'users' ? "bg-card shadow-sm text-primary" : "text-muted-foreground hover:text-foreground")}
              >
                Team Directory
              </button>
              <button 
                onClick={() => setActiveTab('groups')}
                className={cn("px-4 py-2 text-xs font-bold rounded-lg transition-all", activeTab === 'groups' ? "bg-card shadow-sm text-primary" : "text-muted-foreground hover:text-foreground")}
              >
                Managed Groups
              </button>
            </div>
            
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by name or email..." 
                className="pl-9 h-10 rounded-xl border-muted/30 text-sm"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {activeTab === 'users' ? (
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/30 text-left">
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Member</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Email</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Department</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-center">Role</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredUsers.map(user => (
                    <tr key={user.id} className={cn('hover:bg-muted/20 transition-all group', !user.isActive && 'bg-muted/10')}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} src={user.avatar} size="sm" className={!user.isActive ? 'grayscale opacity-50' : ''} />
                          <div className={cn(!user.isActive && 'opacity-60 italic')}>
                            <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{user.name}</p>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">{user.department}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground font-medium">{user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-bold">{user.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className={cn('text-[10px] font-bold tracking-wider', user.role === 'admin' ? 'bg-primary/10 text-primary border-none' : 'bg-muted/50 text-muted-foreground border-none')}>
                          {user.role.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className={cn('h-2 w-2 rounded-full ring-2 ring-background', !user.isActive ? 'bg-gray-400' : user.status === 'online' ? 'bg-green-500' : 'bg-gray-300')} />
                          <span className="text-xs text-foreground font-medium capitalize">{!user.isActive ? 'Inactive' : user.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-2 hover:bg-muted rounded-xl transition-all"><MoreVertical className="h-4 w-4 text-muted-foreground" /></button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border min-w-[180px] rounded-xl shadow-xl z-[var(--z-dropdown)]">
                            <DropdownMenuItem className="gap-2 py-2.5 font-medium cursor-pointer">
                              <Eye className="h-4 w-4 text-muted-foreground" /> View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 py-2.5 font-medium cursor-pointer" onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'editUser', data: { user } } })}>
                              <Edit2 className="h-4 w-4 text-primary" /> Edit User
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 py-2.5 font-medium cursor-pointer">
                              <ShieldCheck className="h-4 w-4 text-secondary" /> Change Role
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {user.isActive ? (
                              <DropdownMenuItem 
                                className="gap-2 py-2.5 text-destructive font-medium cursor-pointer focus:bg-destructive/10" 
                                onClick={() => handleDeactivate(user)}
                                disabled={state.currentUser?.id === user.id}
                              >
                                <Ban className="h-4 w-4" /> Deactivate User
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem 
                                className="gap-2 py-2.5 text-green-600 font-medium cursor-pointer focus:bg-green-50" 
                                onClick={() => handleReactivate(user)}
                              >
                                <CheckCircle className="h-4 w-4" /> Reactivate User
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center flex flex-col items-center">
                <MessageCircle className="h-12 w-12 text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-bold">Group Management</h3>
                <p className="text-sm text-muted-foreground max-w-sm mt-2 mb-6">Centralized group controls for site administrators allow for workspace organization.</p>
                <Button className="gap-2 rounded-xl" onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'createGroup' } })}>
                  <Users2 className="h-4 w-4" />
                  Create New Group
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;