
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
  replyingTo: Message | null;
  forwardingMessage: Message | null;
}

type AppAction =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'CREATE_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'DELETE_USER'; payload: string }
  | { type: 'CREATE_GROUP'; payload: Group }
  | { type: 'UPDATE_GROUP'; payload: Group }
  | { type: 'SEND_MESSAGE'; payload: { conversationId: string; message: Message } }
  | { type: 'SET_ACTIVE_CONVERSATION'; payload: ActiveConversation | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'TOGGLE_RIGHT_PANEL'; payload?: boolean }
  | { type: 'MARK_NOTIFICATIONS_READ' }
  | { type: 'UPDATE_USER_STATUS'; payload: { userId: string; status: UserStatus } }
  | { type: 'ADD_NOTIFICATION'; payload: AppNotification }
  | { type: 'SET_THEME'; payload: ThemePreference }
  | { type: 'SET_REPLYING_TO'; payload: Message | null }
  | { type: 'SET_FORWARDING_MESSAGE'; payload: Message | null }
  | { type: 'ADD_REACTION'; payload: { conversationId: string; messageId: string; emoji: string; userId: string } };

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
  replyingTo: null,
  forwardingMessage: null,
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { ...initialState };
    case 'CREATE_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'UPDATE_USER': {
      const updatedUsers = state.users.map(u => u.id === action.payload.id ? action.payload : u);
      const isCurrent = state.currentUser?.id === action.payload.id;
      return { 
        ...state, 
        users: updatedUsers,
        currentUser: isCurrent ? action.payload : state.currentUser
      };
    }
    case 'DELETE_USER': {
      const isCurrent = state.currentUser?.id === action.payload;
      if (isCurrent) {
        return { ...initialState }; // Log out if deleting self (rare)
      }
      return { 
        ...state, 
        users: state.users.filter(u => u.id !== action.payload),
        // Clear active conversation if it was with the deleted user
        activeConversation: state.activeConversation?.id.includes(action.payload) ? null : state.activeConversation
      };
    }
    case 'CREATE_GROUP':
      return { ...state, groups: [...state.groups, action.payload] };
    case 'UPDATE_GROUP':
      return { ...state, groups: state.groups.map(g => g.id === action.payload.id ? action.payload : g) };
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
    case 'SET_ACTIVE_CONVERSATION':
      return { ...state, activeConversation: action.payload, replyingTo: null };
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
    case 'SET_REPLYING_TO':
      return { ...state, replyingTo: action.payload };
    case 'SET_FORWARDING_MESSAGE':
      return { ...state, forwardingMessage: action.payload };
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
              if (updatedUsers.length === 0) {
                newReactions = newReactions.filter((r) => r.emoji !== emoji);
              } else {
                newReactions[reactionIndex] = { ...reaction, users: updatedUsers };
              }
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

      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: updatedMessages,
        },
      };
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
