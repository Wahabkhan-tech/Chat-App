
"use client";

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import RightPanel from './RightPanel';
import ChatArea from '../chat/ChatArea';
import AdminDashboard from '../admin/AdminDashboard';
import { useAppContext } from '@/context/AppContext';
import CreateUserModal from '../modals/CreateUserModal';
import CreateGroupModal from '../modals/CreateGroupModal';

const AppShell: React.FC = () => {
  const { state } = useAppContext();
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

  // We are using state variables to simulate routes for this mock app
  const [activeView, setActiveView] = useState<'chat' | 'admin'>('chat');

  if (!state.isAuthenticated) return null;

  return (
    <div className="flex h-screen w-full bg-[#f9fafb] overflow-hidden">
      {/* Fixed Sidebar */}
      <Sidebar 
        onViewAdmin={() => setActiveView('admin')} 
        onViewChat={() => setActiveView('chat')} 
        onCreateGroup={() => setIsCreateGroupOpen(true)}
        activeView={activeView}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onCreateUser={() => setIsCreateUserOpen(true)} />
        
        <div className="flex-1 flex overflow-hidden relative">
          {activeView === 'chat' ? (
            <>
              <ChatArea />
              {state.rightPanelOpen && <RightPanel />}
            </>
          ) : (
            <AdminDashboard 
              onCreateUser={() => setIsCreateUserOpen(true)}
              onCreateGroup={() => setIsCreateGroupOpen(true)}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateUserModal open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen} />
      <CreateGroupModal open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen} />
    </div>
  );
};

export default AppShell;
