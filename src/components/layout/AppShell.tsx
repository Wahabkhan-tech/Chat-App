
"use client";

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import RightPanel from './RightPanel';
import ChatArea from '../chat/ChatArea';
import AdminDashboard from '../admin/AdminDashboard';
import FilesPage from '../files/FilesPage';
import SettingsPage from '../settings/SettingsPage';
import { useAppContext } from '@/context/AppContext';
import CreateUserModal from '../modals/CreateUserModal';
import CreateGroupModal from '../modals/CreateGroupModal';
import ForwardMessageModal from '../modals/ForwardMessageModal';

export type AppView = 'chat' | 'admin' | 'files' | 'settings';

const AppShell: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('chat');

  if (!state.isAuthenticated) return null;

  const renderContent = () => {
    switch (activeView) {
      case 'chat':
        return (
          <>
            <ChatArea />
            {state.rightPanelOpen && <RightPanel />}
          </>
        );
      case 'admin':
        return (
          <AdminDashboard 
            onCreateUser={() => setIsCreateUserOpen(true)}
            onCreateGroup={() => setIsCreateGroupOpen(true)}
          />
        );
      case 'files':
        return <FilesPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <ChatArea />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <Sidebar 
        onViewChange={setActiveView} 
        onCreateGroup={() => setIsCreateGroupOpen(true)}
        activeView={activeView}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onCreateUser={() => setIsCreateUserOpen(true)} />
        
        <div className="flex-1 flex overflow-hidden relative">
          {renderContent()}
        </div>
      </div>

      <CreateUserModal open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen} />
      <CreateGroupModal open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen} />
      <ForwardMessageModal 
        open={!!state.forwardingMessage} 
        onOpenChange={(open) => !open && dispatch({ type: 'SET_FORWARDING_MESSAGE', payload: null })} 
      />
    </div>
  );
};

export default AppShell;
