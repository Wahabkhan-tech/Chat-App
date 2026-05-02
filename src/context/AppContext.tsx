
"use client";

import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { User, mockUsers, UserStatus } from '@/mock/users';
import { Group, mockGroups } from '@/mock/groups';
import { Message, mockMessages } from '@/mock/messages';
import { SharedFile, mockFiles } from '@/mock/files';

export type ConversationType = 'dm' | 'group';
export type ThemePreference = 'light' | 'dark' | 'system';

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
}

interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
  users: User[];
  groups: Group[];
  messages: Record<string, Message[]>;
  sharedFiles: SharedFile[];
  activeConversation: ActiveConversation | null;
  searchQuery: string;
  rightPanelOpen: boolean;
  notifications: AppNotification[];
  theme: ThemePreference;
}

type AppAction =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'CREATE_USER'; payload: User }
  | { type: 'CREATE_GROUP'; payload: Group }
  | { type: 'SEND_MESSAGE'; payload: { conversationId: string; message: Message } }
  | { type: 'SET_ACTIVE_CONVERSATION'; payload: ActiveConversation | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'TOGGLE_RIGHT_PANEL'; payload?: boolean }
  | { type: 'MARK_NOTIFICATIONS_READ' }
  | { type: 'UPDATE_USER_STATUS'; payload: { userId: string; status: UserStatus } }
  | { type: 'ADD_NOTIFICATION'; payload: AppNotification }
  | { type: 'SET_THEME'; payload: ThemePreference };

const initialState: AppState = {
  currentUser: null,
  isAuthenticated: false,
  users: mockUsers,
  groups: mockGroups,
  messages: mockMessages,
  sharedFiles: mockFiles,
  activeConversation: null,
  searchQuery: '',
  rightPanelOpen: false,
  notifications: [],
  theme: 'light',
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { ...initialState };
    case 'CREATE_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'CREATE_GROUP':
      return { ...state, groups: [...state.groups, action.payload] };
    case 'SEND_MESSAGE': {
      const { conversationId, message } = action.payload;
      const currentMessages = state.messages[conversationId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: [...currentMessages, message],
        },
      };
    }
    case 'SET_ACTIVE_CONVERSATION':
      return { ...state, activeConversation: action.payload };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'TOGGLE_RIGHT_PANEL':
      return { ...state, rightPanelOpen: action.payload ?? !state.rightPanelOpen };
    case 'MARK_NOTIFICATIONS_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    case 'UPDATE_USER_STATUS':
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.payload.userId ? { ...u, status: action.payload.status } : u
        ),
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications].slice(0, 50),
      };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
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
