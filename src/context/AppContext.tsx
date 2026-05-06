
"use client";

import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { User, mockUsers, UserStatus } from '@/mock/users';
import { Group, mockGroups } from '@/mock/groups';
import { Message, mockMessages, MessageFile } from '@/mock/messages';
import { SharedFile, mockFiles } from '@/mock/files';

export type AppView = 'chat' | 'admin' | 'files' | 'settings';
export type ConversationType = 'dm' | 'group';
export type ThemePreference = 'light' | 'dark' | 'system';
export type ModalType = 'createGroup' | 'createUser' | 'editUser' | 'addMember' | 'confirm' | 'editGroup' | 'userProfile' | 'blockUser' | 'kickMember' | 'leaveGroup' | 'transferOwnership' | null;

export interface ActiveConversation {
  type: ConversationType;
  id: string;
  name: string;
  avatar: string | null;
}

export interface AppNotification {
  id: string;
  type: 'dm_message' | 'group_message' | 'mention' | 'group_added' | 'kicked' | 'promoted' | 'demoted' | 'broadcast' | 'user_joined' | 'ownership_transferred';
  recipientId: string;
  senderId?: string;
  conversationId?: string;
  messageId?: string;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
  onUndo?: () => void;
}

export interface ConversationMeta {
  muted: boolean;
  muteUntil: string | null;
  mutedAt: string | null;
  pinned: boolean;
  pinnedAt: string | null;
  blocked: boolean;
  blockedAt: string | null;
  hidden: boolean;
  unreadCount: number;
  hasUnreadMention: boolean;
}

export interface UploadedFile {
  file: File;
  previewUrl: string;
  name: string;
  size: string;
  type: string;
  mimeType?: string;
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
  conversationMeta: Record<string, ConversationMeta>;
  typingUsers: Record<string, string[]>;
  notifications: AppNotification[];
  theme: ThemePreference;
  replyingTo: Message | null;
  forwardingMessage: Message | null;
  activeModal: ModalType;
  modalData: any;
  toasts: Toast[];
  mediaGallery: {
    open: boolean;
    items: MessageFile[];
    currentIndex: number;
  };
  chatUI: {
    editingMessageId: string | null;
    deleteConfirmMessageId: string | null;
    searchQuery: string;
    isSearchActive: boolean;
    uploadedFiles: UploadedFile[];
  };
  rightPanel: {
    open: boolean;
    activeTab: 'members' | 'about' | 'media' | 'files' | 'links' | 'settings';
    mediaView: 'grid' | 'list';
    filesSort: 'newest' | 'largest' | 'nameAZ';
  };
}

type AppAction =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_ACTIVE_VIEW'; payload: AppView }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'CREATE_USER'; payload: User }
  | { type: 'DEACTIVATE_USER'; payload: string }
  | { type: 'REACTIVATE_USER'; payload: string }
  | { type: 'CREATE_GROUP'; payload: Group }
  | { type: 'UPDATE_GROUP'; payload: Group }
  | { type: 'DELETE_GROUP'; payload: string }
  | { type: 'ADD_GROUP_MEMBERS'; payload: { groupId: string; userIds: string[]; systemMessage: Message } }
  | { type: 'REMOVE_GROUP_MEMBER'; payload: { groupId: string; userId: string; systemMessage: Message } }
  | { type: 'UPDATE_GROUP_SETTINGS'; payload: { groupId: string; settings: any } }
  | { type: 'SEND_MESSAGE'; payload: { conversationId: string; message: Message } }
  | { type: 'EDIT_MESSAGE'; payload: { conversationId: string; messageId: string; newContent: string; editedAt: string } }
  | { type: 'DELETE_MESSAGE'; payload: { conversationId: string; messageId: string; deletedBy: string; deletedAt: string } }
  | { type: 'HIDE_DELETED_MESSAGE'; payload: { conversationId: string; messageId: string; userId: string } }
  | { type: 'SET_MESSAGE_STATUS'; payload: { conversationId: string; messageId: string; status: Message['status'] } }
  | { type: 'SET_ACTIVE_CONVERSATION'; payload: ActiveConversation | null }
  | { type: 'PIN_CONVERSATION'; payload: string }
  | { type: 'UNPIN_CONVERSATION'; payload: string }
  | { type: 'MUTE_CONVERSATION'; payload: { conversationId: string; muteUntil: string | null } }
  | { type: 'UNMUTE_CONVERSATION'; payload: string }
  | { type: 'BLOCK_USER'; payload: string }
  | { type: 'UNBLOCK_USER'; payload: string }
  | { type: 'SET_TYPING'; payload: { conversationId: string; userName: string; isTyping: boolean } }
  | { type: 'ADD_NOTIFICATION'; payload: AppNotification }
  | { type: 'MARK_NOTIFICATIONS_READ' }
  | { type: 'OPEN_MODAL'; payload: { type: ModalType; data?: any } }
  | { type: 'CLOSE_MODAL' }
  | { type: 'ADD_TOAST'; payload: Omit<Toast, 'id'> }
  | { type: 'REMOVE_TOAST'; payload: number }
  | { type: 'SET_REPLYING_TO'; payload: Message | null }
  | { type: 'SET_FORWARDING_MESSAGE'; payload: Message | null }
  | { type: 'SET_CHAT_SEARCH'; payload: { active: boolean; query: string } }
  | { type: 'ADD_REACTION'; payload: { conversationId: string; messageId: string; emoji: string; userId: string } }
  | { type: 'TOGGLE_RIGHT_PANEL'; payload?: boolean }
  | { type: 'SET_RIGHT_PANEL_TAB'; payload: AppState['rightPanel']['activeTab'] }
  | { type: 'SET_MEDIA_VIEW'; payload: AppState['rightPanel']['mediaView'] }
  | { type: 'SET_FILES_SORT'; payload: AppState['rightPanel']['filesSort'] }
  | { type: 'PROMOTE_TO_ADMIN'; payload: { groupId: string; userId: string; systemMessage?: Message } }
  | { type: 'DEMOTE_FROM_ADMIN'; payload: { groupId: string; userId: string; systemMessage?: Message } }
  | { type: 'TRANSFER_ADMIN_AND_LEAVE'; payload: { groupId: string; leavingUserId: string; newAdminId: string; systemMessages: Message[] } }
  | { type: 'TRANSFER_OWNERSHIP'; payload: { groupId: string; oldOwnerId: string; newOwnerId: string; systemMessage: Message } }
  | { type: 'OPEN_GALLERY'; payload: { items: MessageFile[]; index: number } }
  | { type: 'CLOSE_GALLERY' }
  | { type: 'NAVIGATE_GALLERY'; payload: number }
  | { type: 'SET_THEME'; payload: ThemePreference }
  | { type: 'MARK_CONVERSATION_READ'; payload: string }
  | { type: 'MARK_CONVERSATION_UNREAD'; payload: string }
  | { type: 'UNDO_DELETE'; payload: { conversationId: string; messageId: string } }
  | { type: 'ADD_UPLOADED_FILES'; payload: UploadedFile[] }
  | { type: 'REMOVE_UPLOADED_FILE'; payload: number }
  | { type: 'CLEAR_UPLOADED_FILES' }
  | { type: 'SET_DELETE_CONFIRM'; payload: string | null };

const initialState: AppState = {
  currentUser: null,
  isAuthenticated: false,
  activeView: 'chat',
  users: mockUsers.map(u => ({ ...u, isActive: true })),
  groups: mockGroups,
  messages: mockMessages,
  sharedFiles: mockFiles,
  activeConversation: null,
  conversationMeta: {},
  typingUsers: {},
  notifications: [],
  theme: 'system',
  replyingTo: null,
  forwardingMessage: null,
  activeModal: null,
  modalData: null,
  toasts: [],
  mediaGallery: { open: false, items: [], currentIndex: 0 },
  chatUI: { 
    editingMessageId: null, 
    deleteConfirmMessageId: null, 
    searchQuery: '', 
    isSearchActive: false,
    uploadedFiles: []
  },
  rightPanel: {
    open: false,
    activeTab: 'about',
    mediaView: 'grid',
    filesSort: 'newest'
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
    case 'UPDATE_USER':
      return { 
        ...state, 
        users: state.users.map(u => u.id === action.payload.id ? action.payload : u),
        currentUser: state.currentUser?.id === action.payload.id ? action.payload : state.currentUser
      };
    case 'CREATE_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'DEACTIVATE_USER':
      return {
        ...state,
        users: state.users.map(u => u.id === action.payload ? { ...u, isActive: false, status: 'offline' } : u)
      };
    case 'REACTIVATE_USER':
      return {
        ...state,
        users: state.users.map(u => u.id === action.payload ? { ...u, isActive: true } : u)
      };
    case 'CREATE_GROUP':
      return { ...state, groups: [...state.groups, action.payload], activeConversation: { type: 'group', id: action.payload.id, name: action.payload.name, avatar: action.payload.avatar } };
    case 'UPDATE_GROUP':
      return { ...state, groups: state.groups.map(g => g.id === action.payload.id ? action.payload : g) };
    case 'DELETE_GROUP':
      return { 
        ...state, 
        groups: state.groups.filter(g => g.id !== action.payload),
        activeConversation: state.activeConversation?.id === action.payload ? null : state.activeConversation
      };
    case 'ADD_GROUP_MEMBERS':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? { ...g, members: [...new Set([...g.members, ...action.payload.userIds])] } : g),
        messages: { ...state.messages, [action.payload.groupId]: [...(state.messages[action.payload.groupId] || []), action.payload.systemMessage] }
      };
    case 'REMOVE_GROUP_MEMBER':
      return {
        ...state,
        groups: state.groups.map(g => {
          if (g.id !== action.payload.groupId) return g;
          
          const newMembers = g.members.filter(m => m !== action.payload.userId);
          const newAdmins = g.admins.filter(a => a !== action.payload.userId);
          let newOwnerId = g.ownerId;
          
          if (action.payload.userId === g.ownerId) {
            newOwnerId = newAdmins[0] || newMembers[0] || '';
          }
          
          return {
            ...g,
            members: newMembers,
            admins: newAdmins,
            ownerId: newOwnerId
          };
        }),
        messages: { ...state.messages, [action.payload.groupId]: [...(state.messages[action.payload.groupId] || []), action.payload.systemMessage] },
        activeConversation: (state.activeConversation?.id === action.payload.groupId && state.currentUser?.id === action.payload.userId) ? null : state.activeConversation
      };
    case 'TRANSFER_ADMIN_AND_LEAVE':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? { 
          ...g, 
          ownerId: action.payload.newAdminId,
          admins: [...new Set([...g.admins.filter(a => a !== action.payload.leavingUserId), action.payload.newAdminId])],
          members: g.members.filter(m => m !== action.payload.leavingUserId)
        } : g),
        messages: { 
          ...state.messages, 
          [action.payload.groupId]: [...(state.messages[action.payload.groupId] || []), ...action.payload.systemMessages] 
        },
        activeConversation: (state.activeConversation?.id === action.payload.groupId) ? null : state.activeConversation
      };
    case 'TRANSFER_OWNERSHIP':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? {
          ...g,
          ownerId: action.payload.newOwnerId,
          admins: [...new Set([...g.admins, action.payload.newOwnerId, action.payload.oldOwnerId])]
        } : g),
        messages: {
          ...state.messages,
          [action.payload.groupId]: [...(state.messages[action.payload.groupId] || []), action.payload.systemMessage]
        }
      };
    case 'UPDATE_GROUP_SETTINGS':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? { ...g, settings: { ...g.settings, ...action.payload.settings } } : g)
      };
    case 'SEND_MESSAGE': {
      const { conversationId, message } = action.payload;
      const meta = state.conversationMeta[conversationId] || { muted: false, pinned: false, unreadCount: 0 };
      
      const newFiles: SharedFile[] = (message.files || []).map(f => ({
        id: `f_${Date.now()}_${Math.random()}`,
        name: f.name,
        size: f.size,
        type: f.type,
        uploadedBy: message.senderId,
        conversationId: conversationId,
        timestamp: message.timestamp,
        previewUrl: f.url
      }));

      const newLinks: SharedFile[] = (message.links || []).map(l => ({
        id: `l_${Date.now()}_${Math.random()}`,
        name: l.title || l.url,
        size: l.domain,
        type: 'link',
        uploadedBy: message.senderId,
        conversationId: conversationId,
        timestamp: message.timestamp,
        previewUrl: l.url
      }));

      return {
        ...state,
        messages: { ...state.messages, [conversationId]: [...(state.messages[conversationId] || []), message] },
        sharedFiles: [...state.sharedFiles, ...newFiles, ...newLinks],
        conversationMeta: {
          ...state.conversationMeta,
          [conversationId]: { ...meta, unreadCount: 0 }
        },
        replyingTo: null,
        forwardingMessage: null,
        chatUI: { ...state.chatUI, uploadedFiles: [] }
      };
    }
    case 'EDIT_MESSAGE':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.conversationId]: (state.messages[action.payload.conversationId] || []).map(m => m.id === action.payload.messageId ? { ...m, content: action.payload.newContent, editedAt: action.payload.editedAt } : m)
        },
        chatUI: { ...state.chatUI, editingMessageId: null }
      };
    case 'DELETE_MESSAGE':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.conversationId]: (state.messages[action.payload.conversationId] || []).map(m => m.id === action.payload.messageId ? { ...m, isDeleted: true, deletedBy: action.payload.deletedBy, deletedAt: action.payload.deletedAt } : m)
        },
        chatUI: { ...state.chatUI, deleteConfirmMessageId: null }
      };
    case 'HIDE_DELETED_MESSAGE':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.conversationId]: (state.messages[action.payload.conversationId] || []).map(m => 
            m.id === action.payload.messageId 
              ? { ...m, hiddenFor: [...(m.hiddenFor || []), action.payload.userId] } 
              : m
          )
        },
        chatUI: { ...state.chatUI, deleteConfirmMessageId: null }
      };
    case 'UNDO_DELETE':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.conversationId]: (state.messages[action.payload.conversationId] || []).map(m => 
            m.id === action.payload.messageId 
              ? { ...m, isDeleted: false, hiddenFor: (m.hiddenFor || []).filter(u => u !== state.currentUser?.id), deletedAt: undefined, deletedBy: undefined } 
              : m
          )
        }
      };
    case 'SET_MESSAGE_STATUS':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.conversationId]: (state.messages[action.payload.conversationId] || []).map(m => m.id === action.payload.messageId ? { ...m, status: action.payload.status } : m)
        }
      };
    case 'SET_ACTIVE_CONVERSATION': {
      const convId = action.payload?.id;
      const newMeta = convId ? { 
        ...(state.conversationMeta[convId] || { muted: false, pinned: false, unreadCount: 0 }),
        unreadCount: 0,
        hasMention: false
      } : null;
      
      return {
        ...state,
        activeConversation: action.payload,
        activeView: action.payload ? 'chat' : state.activeView,
        conversationMeta: convId ? { ...state.conversationMeta, [convId]: newMeta! } : state.conversationMeta,
        chatUI: { ...state.chatUI, isSearchActive: false, searchQuery: '', uploadedFiles: [] }
      };
    }
    case 'PIN_CONVERSATION':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload]: { ...(state.conversationMeta[action.payload] || { muted: false, unreadCount: 0 }), pinned: true, pinnedAt: new Date().toISOString() }
        }
      };
    case 'UNPIN_CONVERSATION':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload]: { ...(state.conversationMeta[action.payload] || { muted: false, unreadCount: 0 }), pinned: false, pinnedAt: null }
        }
      };
    case 'MUTE_CONVERSATION':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload.conversationId]: { 
            ...(state.conversationMeta[action.payload.conversationId] || { pinned: false, unreadCount: 0 }), 
            muted: true, 
            muteUntil: action.payload.muteUntil,
            mutedAt: new Date().toISOString()
          }
        }
      };
    case 'UNMUTE_CONVERSATION':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload]: { ...(state.conversationMeta[action.payload] || { muted: false, pinned: false }), muted: false, muteUntil: null }
        }
      };
    case 'BLOCK_USER':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload]: { ...(state.conversationMeta[action.payload] || { muted: false, pinned: false, unreadCount: 0 }), blocked: true, blockedAt: new Date().toISOString() }
        }
      };
    case 'UNBLOCK_USER':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload]: { ...(state.conversationMeta[action.payload] || { muted: false, pinned: false, unreadCount: 0 }), blocked: false, blockedAt: null }
        }
      };
    case 'SET_TYPING': {
      const current = state.typingUsers[action.payload.conversationId] || [];
      const updated = action.payload.isTyping 
        ? [...new Set([...current, action.payload.userName])]
        : current.filter(u => u !== action.payload.userName);
      return { ...state, typingUsers: { ...state.typingUsers, [action.payload.conversationId]: updated } };
    }
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications].slice(0, 100) };
    case 'MARK_NOTIFICATIONS_READ':
      return { ...state, notifications: state.notifications.map(n => n.recipientId === state.currentUser?.id ? { ...n, read: true } : n) };
    case 'OPEN_MODAL':
      return { ...state, activeModal: action.payload.type, modalData: action.payload.data };
    case 'CLOSE_MODAL':
      return { ...state, activeModal: null, modalData: null };
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, { ...action.payload, id: Date.now() }] };
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) };
    case 'SET_REPLYING_TO':
      return { ...state, replyingTo: action.payload };
    case 'SET_FORWARDING_MESSAGE':
      return { ...state, forwardingMessage: action.payload };
    case 'SET_CHAT_SEARCH':
      return { ...state, chatUI: { ...state.chatUI, isSearchActive: action.payload.active, searchQuery: action.payload.query } };
    case 'ADD_REACTION': {
      const { conversationId, messageId, emoji, userId } = action.payload;
      const updatedMessages = (state.messages[conversationId] || []).map(m => {
        if (m.id === messageId) {
          let reactions = [...m.reactions];
          reactions = reactions.map(r => ({
            ...r,
            users: r.users.filter(u => u !== userId)
          })).filter(r => r.users.length > 0);
          const wasSameEmoji = m.reactions.find(r => r.emoji === emoji && r.users.includes(userId));
          if (!wasSameEmoji) {
            const rIndex = reactions.findIndex(r => r.emoji === emoji);
            if (rIndex > -1) {
              reactions[rIndex].users.push(userId);
            } else {
              reactions.push({ emoji, users: [userId] });
            }
          }
          return { ...m, reactions };
        }
        return m;
      });
      return { ...state, messages: { ...state.messages, [conversationId]: updatedMessages } };
    }
    case 'TOGGLE_RIGHT_PANEL':
      return {
        ...state,
        rightPanel: {
          ...state.rightPanel,
          open: action.payload !== undefined ? action.payload : !state.rightPanel.open
        }
      };
    case 'SET_RIGHT_PANEL_TAB':
      return {
        ...state,
        rightPanel: { ...state.rightPanel, activeTab: action.payload }
      };
    case 'SET_MEDIA_VIEW':
      return {
        ...state,
        rightPanel: { ...state.rightPanel, mediaView: action.payload }
      };
    case 'SET_FILES_SORT':
      return {
        ...state,
        rightPanel: { ...state.rightPanel, filesSort: action.payload }
      };
    case 'PROMOTE_TO_ADMIN':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? { ...g, admins: [...new Set([...g.admins, action.payload.userId])] } : g),
        messages: action.payload.systemMessage ? { 
          ...state.messages, 
          [action.payload.groupId]: [...(state.messages[action.payload.groupId] || []), action.payload.systemMessage] 
        } : state.messages
      };
    case 'DEMOTE_FROM_ADMIN':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.groupId ? { ...g, admins: g.admins.filter(a => a !== action.payload.userId) } : g),
        messages: action.payload.systemMessage ? { 
          ...state.messages, 
          [action.payload.groupId]: [...(state.messages[action.payload.groupId] || []), action.payload.systemMessage] 
        } : state.messages
      };
    case 'OPEN_GALLERY':
      return {
        ...state,
        mediaGallery: { open: true, items: action.payload.items, currentIndex: action.payload.index }
      };
    case 'CLOSE_GALLERY':
      return { ...state, mediaGallery: { ...state.mediaGallery, open: false } };
    case 'NAVIGATE_GALLERY':
      const newIdx = (state.mediaGallery.currentIndex + action.payload + state.mediaGallery.items.length) % state.mediaGallery.items.length;
      return { ...state, mediaGallery: { ...state.mediaGallery, currentIndex: newIdx } };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'MARK_CONVERSATION_READ':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload]: { ...(state.conversationMeta[action.payload] || { muted: false, pinned: false }), unreadCount: 0, hasUnreadMention: false }
        }
      };
    case 'MARK_CONVERSATION_UNREAD':
      return {
        ...state,
        conversationMeta: {
          ...state.conversationMeta,
          [action.payload]: { ...(state.conversationMeta[action.payload] || { muted: false, pinned: false }), unreadCount: 1 }
        }
      };
    case 'ADD_UPLOADED_FILES':
      return {
        ...state,
        chatUI: {
          ...state.chatUI,
          uploadedFiles: [...state.chatUI.uploadedFiles, ...action.payload].slice(0, 10)
        }
      };
    case 'REMOVE_UPLOADED_FILE':
      return {
        ...state,
        chatUI: {
          ...state.chatUI,
          uploadedFiles: state.chatUI.uploadedFiles.filter((_, i) => i !== action.payload)
        }
      };
    case 'CLEAR_UPLOADED_FILES':
      return {
        ...state,
        chatUI: {
          ...state.chatUI,
          uploadedFiles: []
        }
      };
    case 'SET_DELETE_CONFIRM':
      return {
        ...state,
        chatUI: { ...state.chatUI, deleteConfirmMessageId: action.payload }
      };
    default:
      return state;
  }
};

const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<AppAction> } | undefined>(undefined);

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

  useEffect(() => {
    const checkMuteExpiry = () => {
      const now = new Date();
      Object.entries(state.conversationMeta).forEach(([convId, meta]) => {
        if (meta.muted && meta.muteUntil && new Date(meta.muteUntil) < now) {
          dispatch({ type: 'UNMUTE_CONVERSATION', payload: convId });
          dispatch({ type: 'ADD_TOAST', payload: { message: `🔔 Notifications restored for ${convId}`, type: 'info' } });
        }
      });
    };

    const interval = setInterval(checkMuteExpiry, 60000);
    return () => clearInterval(interval);
  }, [state.conversationMeta]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};
