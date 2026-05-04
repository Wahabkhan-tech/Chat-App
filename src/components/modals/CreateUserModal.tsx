
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext } from '@/context/AppContext';
import { User, UserRole } from '@/mock/users';
import { toast } from '@/hooks/use-toast';
import Modal from '../ui/Modal';

const CreateUserModal: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const isOpen = state.activeModal === 'createUser';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    role: 'user' as UserRole,
    password: ''
  });

  const handleClose = useCallback(() => {
    setFormData({ name: '', email: '', department: '', role: 'user', password: '' });
    dispatch({ type: 'CLOSE_MODAL' });
  }, [dispatch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newUser: User = {
      id: `u${Date.now()}`,
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      department: formData.department,
      status: 'offline',
      avatar: `https://picsum.photos/seed/${formData.name.replace(/\s+/g, '')}/150/150`,
      createdAt: new Date().toISOString()
    };

    dispatch({ type: 'CREATE_USER', payload: newUser });
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        id: `n${Date.now()}`,
        message: `Admin created a new user: ${formData.name}`,
        timestamp: new Date().toISOString(),
        read: false
      }
    });

    toast({
      title: "User created",
      description: `${formData.name} has been added to the workspace.`,
    });

    handleClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Team Member">
      <form onSubmit={handleSubmit} className="p-6 pt-2 space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Full Name</Label>
            <Input 
              id="name" 
              placeholder="Arham Nawaz" 
              required 
              value={formData.name}
              className="rounded-xl border-border h-11"
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Work Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="arham@mawbytec.com" 
              required 
              value={formData.email}
              className="rounded-xl border-border h-11"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Department</Label>
              <Input 
                id="department" 
                placeholder="Engineering" 
                value={formData.department}
                className="rounded-xl border-border h-11"
                onChange={(e) => setFormData({...formData, department: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Workspace Role</Label>
              <Select 
                value={formData.role} 
                onValueChange={(val: UserRole) => setFormData({...formData, role: val})}
              >
                <SelectTrigger className="rounded-xl border-border h-11">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Initial Password</Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="••••••••" 
              required 
              minLength={6}
              value={formData.password}
              className="rounded-xl border-border h-11"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>
        </div>
        <div className="flex gap-3 pt-4 border-t">
          <Button type="button" variant="ghost" className="flex-1 rounded-xl font-bold" onClick={handleClose}>Cancel</Button>
          <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold h-11 shadow-lg shadow-primary/20">Create User</Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateUserModal;
