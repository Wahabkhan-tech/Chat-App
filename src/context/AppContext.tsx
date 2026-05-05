
"use client";

import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { User, mockUsers, UserStatus } from '@/mock/users';
import { Group, mockGroups } from '@/mock/groups';
import { Message, mockMessages } from '@/mock/messages';
import { SharedFile, mockFiles } from '@/mock/files';

export type AppView = 'chat' | 'admin' | 'files' | 'settings';
export type ConversationType = 'dm' | 'group';
export type ThemePreference = 'light' | 'dark' | 'system';
export type ModalType = 'createGroup' | 'createUser' | 'editUser' | 'addMember' | 'confirm' | 'editGroup' | 'filePreview' | 'userProfile' | null;

export interface ActiveConversation {
  type: ConversationType;
  id: string;
  name: string;
  avatar: string | null;
}

export interface AppNotification {
  id: string;
  message: string;
  conversationId?: string;
  timestamp: string;
  read: boolean;
  type?: 'mention' | 'general';
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
  onUndo?: () => void;
}

export interface RightPanelState {
  open: boolean;
  activeTab: 'members' | 'about' | 'media' | 'files' | 'links';
  mediaView: 'grid' | 'list';
  mediaFilter: 'all' | 'images' | 'videos' | 'gifs';
  filesView: 'list' | 'grid';
  filesFilter: 'all' | 'pdf' | 'word' | 'excel' | 'powerpoint' | 'images' | 'other';
  filesSort: 'newest' | 'oldest' | 'largest' | 'smallest' | 'nameAZ' | 'nameZA';
  linksFilter: 'all' | 'websites' | 'docs' | 'videos';
}

interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
  activeView: AppView;
  users: User[];
  groups: Group[];
  messages: Record<string, Message[]>;
  sharedFiles: SharedFile[];
  activeConversation: ActiveConversation | null;
  searchQuery: string;
  rightPanel: RightPanelState;
  notifications: AppNotification[];
  theme: ThemePreference;
  replyingTo: Message | null;
  forwardingMessage: Message | null;
  activeModal: ModalType;
  modalData: any;
  toasts: Toast[];
  lightbox: {
    open: boolean;
    currentIndex: number;
    items: any[];
  };
  chatUI: {
    editingMessageId: string | null;
    deleteConfirmMessageId: string | null;
  }
}

type AppAction =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_ACTIVE_VIEW'; payload: AppView }
  | { type: 'CREATE_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'DEACTIVATE_USER'; payload: string }
  | { type: 'REACTIVATE_USER'; payload: string }
  | { type: 'CREATE_GROUP'; payload: Group }
  | { type: 'UPDATE_GROUP'; payload: Group }
  | { type: 'ADD_GROUP_MEMBERS'; payload: { groupId: string; userIds: string[]; systemMessage: Message } }
  | { type: 'REMOVE_GROUP_MEMBER'; payload: { groupId: string; userId: string; systemMessage: Message } }
  | { type: 'PROMOTE_TO_ADMIN'; payload: { groupId: string; userId: string } }
  | { type: 'DEMOTE_FROM_ADMIN'; payload: { groupId: string; userId: string } }
  | { type: 'DELETE_GROUP'; payload: string }
  | { type: 'SEND_MESSAGE'; payload: { conversationId: string; message: Message } }
  | { type: 'EDIT_MESSAGE'; payload: { conversationId: string; messageId: string; newContent: string; editedAt: string } }
  | { type: 'DELETE_MESSAGE'; payload: { conversationId: string; messageId: string; deletedBy: string; deletedAt: string } }
  | { type: 'UNDO_DELETE'; payload: { conversationId: string; messageId: string } }
  | { type: 'HIDE_DELETED_MESSAGE'; payload: { conversationId: string; messageId: string; userId: string } }
  | { type: 'SET_EDITING_MESSAGE'; payload: string | null }
  | { type: 'SET_DELETE_CONFIRM'; payload: string | null }
  | { type: 'SET_ACTIVE_CONVERSATION'; payload: ActiveConversation | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'TOGGLE_RIGHT_PANEL'; payload?: boolean }
  | { type: 'SET_RIGHT_PANEL_TAB'; payload: RightPanelState['activeTab'] }
  | { type: 'SET_MEDIA_VIEW'; payload: RightPanelState['mediaView'] }
  | { type: 'SET_MEDIA_FILTER'; payload: RightPanelState['mediaFilter'] }
  | { type: 'SET_FILES_VIEW'; payload: RightPanelState['filesView'] }
  | { type: 'SET_FILES_FILTER'; payload: RightPanelState['filesFilter'] }
  | { type: 'SET_FILES_SORT'; payload: RightPanelState['filesSort'] }
  | { type: 'SET_LINKS_FILTER'; payload: RightPanelState['linksFilter'] }
  | { type: 'OPEN_LIGHTBOX'; payload: { items: any[]; index: number } }
  | { type: 'CLOSE_LIGHTBOX' }
  | { type: 'NAVIGATE_LIGHTBOX'; payload: number }
  | { type: 'MARK_NOTIFICATIONS_READ' }
  | { type: 'ADD_NOTIFICATION'; payload: AppNotification }
  | { type: 'SET_THEME'; payload: ThemePreference }
  | { type: 'SET_REPLYING_TO'; payload: Message | null }
  | { type: 'SET_FORWARDING_MESSAGE'; payload: Message | null }
  | { type: 'OPEN_MODAL'; payload: { type: ModalType; data?: any } }
  | { type: 'CLOSE_MODAL' }
  | { type: 'ADD_TOAST'; payload: Omit<Toast, 'id'> }
  | { type: 'REMOVE_TOAST'; payload: number }
  | { type: 'ADD_REACTION'; payload: { conversationId: string; messageId: string; emoji: string; userId: string } }
  | { type: 'TOGGLE_MUTE_GROUP'; payload: string };

const initialState: AppState = {
  currentUser: null,
  isAuthenticated: false,
  activeView: 'chat',
  users: mockUsers.map(u => ({ ...u, isActive: true })),
  groups: mockGroups.map(g => ({ ...g, admins: g.admins || [g.adminId], muted: false })),
  messages: mockMessages,
  sharedFiles: mockFiles,
  activeConversation: null,
  searchQuery: '',
  rightPanel: {
    open: false,
    activeTab: 'about',
    mediaView: 'grid',
    mediaFilter: 'all',
    filesView: 'list',
    filesFilter: 'all',
    filesSort: 'newest',
    linksFilter: 'all',
  },
  notifications: [],
  theme: 'system',
  replyingTo: null,
  forwardingMessage: null,
  activeModal: null,
  modalData: null,
  toasts: [],
  lightbox: {
    open: false,
    currentIndex: 0,
    items: [],
  },
  chatUI: {
    editingMessageId: null,
    deleteConfirmMessageId: null,
  }
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { ...initialState };
    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload, activeModal: null };
    case 'CREATE_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'UPDATE_USER': {
      const updatedUsers = state.users.map(u => u.id === action.payload.id ? action.payload : u);
      return { 
        ...state, 
        users: updatedUsers,
        currentUser: state.currentUser?.id === action.payload.id ? action.payload : state.currentUser
      };
    }
    case 'DEACTIVATE_USER':
      return {
        ...state,
        users: state.users.map(u => u.id === action.payload ? { ...u, status: 'offline', isActive: false } : u),
        groups: state.groups.map(g => ({
          ...g,
          members: g.members.filter(m => m !== action.payload),
          admins: g.admins.filter(a => a !== action.payload)
        })),
        activeConversation: state.activeConversation?.id.includes(action.payload) ? null : state.activeConversation
      };
    case 'REACTIVATE_USER':
      return {
        ...state,
        users: state.users.map(u => u.id === action.payload ? { ...u, isActive: true } : u)
      };
    case 'CREATE_GROUP':
      return { 
        ...state, 
        groups: [...state.groups, action.payload],
        activeView: 'chat',
        activeConversation: {
          type: 'group',
          id: action.payload.id,
          name: action.payload.name,
          avatar: action.payload.avatar
        }
      };
    case 'UPDATE_GROUP':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.id ? action.payload : g),
        activeConversation: state.activeConversation?.id === action.payload.id 
          ? { ...state.activeConversation, name: action.payload.name, avatar: action.payload.avatar }
          : state.activeConversation
      };
    case 'ADD_GROUP_MEMBERS': {
      const { groupId, userIds, systemMessage } = action.payload;
      return {
        ...state,
        groups: state.groups.map(g => g.id === groupId ? { ...g, members: [...new Set([...g.members, ...userIds])] } : g),
        messages: {
          ...state.messages,
          [groupId]: [...(state.messages[groupId] || []), systemMessage]
        }
      };
    }
    case 'REMOVE_GROUP_MEMBER': {
      const { groupId, userId, systemMessage } = action.payload;
      const isMe = state.currentUser?.id === userId;
      return {
        ...state,
        groups: state.groups.map(g => g.id === groupId ? { 
          ...g, 
          members: g.members.filter(m => m !== userId),
          admins: g.admins.filter(a => a !== userId)
        } : g),
        messages: {
          ...state.messages,
          [groupId]: [...(state.messages[groupId] || []), systemMessage]
        },
        activeConversation: (isMe && state.activeConversation?.id === groupId) ? null : state.activeConversation
      };
    }
    case 'PROMOTE_TO_ADMIN':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? { ...g, admins: [...new Set([...g.admins, action.payload.userId])] } : g)
      };
    case 'DEMOTE_FROM_ADMIN':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? { ...g, admins: g.admins.filter(a => a !== action.payload.userId) } : g)
      };
    case 'DELETE_GROUP':
      return {
        ...state,
        groups: state.groups.filter(g => g.id !== action.payload),
        activeConversation: state.activeConversation?.id === action.payload ? null : state.activeConversation
      };
    case 'SEND_MESSAGE': {
      const { conversationId, message } = action.payload;
      const currentMessages = state.messages[conversationId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: [...currentMessages, message],
        },
        replyingTo: null,
      };
    }
    case 'EDIT_MESSAGE': {
      const { conversationId, messageId, newContent, editedAt } = action.payload;
      const conversationMessages = state.messages[conversationId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: conversationMessages.map(m => m.id === messageId ? { ...m, content: newContent, editedAt } : m)
        },
        chatUI: { ...state.chatUI, editingMessageId: null }
      };
    }
    case 'DELETE_MESSAGE': {
      const { conversationId, messageId, deletedBy, deletedAt } = action.payload;
      const conversationMessages = state.messages[conversationId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: conversationMessages.map(m => m.id === messageId ? { ...m, isDeleted: true, deletedBy, deletedAt } : m)
        },
        chatUI: { ...state.chatUI, deleteConfirmMessageId: null }
      };
    }
    case 'UNDO_DELETE': {
      const { conversationId, messageId } = action.payload;
      const conversationMessages = state.messages[conversationId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: conversationMessages.map(m => m.id === messageId ? { ...m, isDeleted: false, deletedAt: undefined, deletedBy: undefined } : m)
        }
      };
    }
    case 'HIDE_DELETED_MESSAGE': {
      const { conversationId, messageId, userId } = action.payload;
      const conversationMessages = state.messages[conversationId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: conversationMessages.map(m => m.id === messageId ? { ...m, hiddenFor: [...(m.hiddenFor || []), userId] } : m)
        }
      };
    }
    case 'SET_EDITING_MESSAGE':
      return { ...state, chatUI: { ...state.chatUI, editingMessageId: action.payload, deleteConfirmMessageId: null } };
    case 'SET_DELETE_CONFIRM':
      return { ...state, chatUI: { ...state.chatUI, deleteConfirmMessageId: action.payload, editingMessageId: null } };
    case 'SET_ACTIVE_CONVERSATION':
      return { 
        ...state, 
        activeView: 'chat',
        activeConversation: action.payload, 
        replyingTo: null,
        chatUI: { editingMessageId: null, deleteConfirmMessageId: null },
        rightPanel: { ...state.rightPanel, activeTab: action.payload?.type === 'group' ? 'members' : 'about' }
      };
    case 'OPEN_MODAL':
      return { ...state, activeModal: action.payload.type, modalData: action.payload.data };
    case 'CLOSE_MODAL':
      return { ...state, activeModal: null, modalData: null };
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, { ...action.payload, id: Date.now() }] };
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'TOGGLE_RIGHT_PANEL':
      return { ...state, rightPanel: { ...state.rightPanel, open: action.payload ?? !state.rightPanel.open } };
    case 'SET_RIGHT_PANEL_TAB':
      return { ...state, rightPanel: { ...state.rightPanel, activeTab: action.payload } };
    case 'SET_MEDIA_VIEW':
      return { ...state, rightPanel: { ...state.rightPanel, mediaView: action.payload } };
    case 'SET_MEDIA_FILTER':
      return { ...state, rightPanel: { ...state.rightPanel, mediaFilter: action.payload } };
    case 'SET_FILES_VIEW':
      return { ...state, rightPanel: { ...state.rightPanel, filesView: action.payload } };
    case 'SET_FILES_FILTER':
      return { ...state, rightPanel: { ...state.rightPanel, filesFilter: action.payload } };
    case 'SET_FILES_SORT':
      return { ...state, rightPanel: { ...state.rightPanel, filesSort: action.payload } };
    case 'SET_LINKS_FILTER':
      return { ...state, rightPanel: { ...state.rightPanel, linksFilter: action.payload } };
    case 'OPEN_LIGHTBOX':
      return { ...state, lightbox: { open: true, items: action.payload.items, currentIndex: action.payload.index } };
    case 'CLOSE_LIGHTBOX':
      return { ...state, lightbox: { ...state.lightbox, open: false } };
    case 'NAVIGATE_LIGHTBOX': {
      const newIndex = (state.lightbox.currentIndex + action.payload + state.lightbox.items.length) % state.lightbox.items.length;
      return { ...state, lightbox: { ...state.lightbox, currentIndex: newIndex } };
    }
    case 'MARK_NOTIFICATIONS_READ':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications].slice(0, 50) };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_REPLYING_TO':
      return { ...state, replyingTo: action.payload };
    case 'SET_FORWARDING_MESSAGE':
      return { ...state, forwardingMessage: action.payload };
    case 'TOGGLE_MUTE_GROUP':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload ? { ...g, muted: !g.muted } : g)
      };
    case 'ADD_REACTION': {
      const { conversationId, messageId, emoji, userId } = action.payload;
      const conversationMessages = state.messages[conversationId] || [];
      const updatedMessages = conversationMessages.map((msg) => {
        if (msg.id === messageId) {
          const reactionIndex = msg.reactions.findIndex((r) => r.emoji === emoji);
          let newReactions = [...msg.reactions];
          if (reactionIndex > -1) {
            const reaction = newReactions[reactionIndex];
            if (reaction.users.includes(userId)) {
              const updatedUsers = reaction.users.filter((u) => u !== userId);
              if (updatedUsers.length === 0) newReactions = newReactions.filter((r) => r.emoji !== emoji);
              else newReactions[reactionIndex] = { ...reaction, users: updatedUsers };
            } else {
              newReactions[reactionIndex] = { ...reaction, users: [...reaction.users, userId] };
            }
          } else {
            newReactions.push({ emoji, users: [userId] });
          }
          return { ...msg, reactions: newReactions };
        }
        return msg;
      });
      return { ...state, messages: { ...state.messages, [conversationId]: updatedMessages } };
    }
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (state.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(state.theme);
    }
  }, [state.theme]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};
