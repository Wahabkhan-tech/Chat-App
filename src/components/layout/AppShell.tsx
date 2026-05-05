
"use client";

import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import RightPanel from './RightPanel';
import ChatArea from '../chat/ChatArea';
import AdminDashboard from '../admin/AdminDashboard';
import FilesPage from '../files/FilesPage';
import SettingsPage from '../settings/SettingsPage';
import { useAppContext } from '@/context/AppContext';

// Modals
import CreateUserModal from '../modals/CreateUserModal';
import CreateGroupModal from '../modals/CreateGroupModal';
import AddMemberModal from '../modals/AddMemberModal';
import EditUserModal from '../modals/EditUserModal';
import EditGroupModal from '../modals/EditGroupModal';
import UserProfileModal from '../modals/UserProfileModal';
import ConfirmModal from '../modals/ConfirmModal';
import ForwardMessageModal from '../modals/ForwardMessageModal';
import FilePreviewModal from '../modals/FilePreviewModal';
import LeaveGroupModal from '../modals/LeaveGroupModal';
import ToastContainer from '../ui/Toast';

const AppShell: React.FC = () => {
  const { state, dispatch } = useAppContext();

  if (!state.isAuthenticated) return null;

  const renderContent = () => {
    switch (state.activeView) {
      case 'chat':
        return (
          <>
            <ChatArea />
            <RightPanel />
          </>
        );
      case 'admin':
        return <AdminDashboard />;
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
        onViewChange={(view) => dispatch({ type: 'SET_ACTIVE_VIEW', payload: view })} 
        onCreateGroup={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'createGroup' } })}
        activeView={state.activeView}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onCreateUser={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'createUser' } })} />
        
        <div className="flex-1 flex overflow-hidden relative">
          {renderContent()}
        </div>
      </div>

      {/* Global Modals Manager */}
      <CreateUserModal />
      <CreateGroupModal />
      <AddMemberModal />
      <EditUserModal />
      <EditGroupModal />
      <UserProfileModal />
      <ConfirmModal />
      <FilePreviewModal />
      <LeaveGroupModal />
      <ForwardMessageModal 
        open={!!state.forwardingMessage} 
        onOpenChange={(open) => !open && dispatch({ type: 'SET_FORWARDING_MESSAGE', payload: null })} 
      />

      {/* Global Toast Manager */}
      <ToastContainer />
    </div>
  );
};

export default AppShell;
