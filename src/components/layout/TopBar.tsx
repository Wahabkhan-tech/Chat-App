
"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Bell, Search, UserPlus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Avatar from '../ui/Avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface TopBarProps {
  onCreateUser: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onCreateUser }) => {
  const { state, dispatch } = useAppContext();
  const unreadCount = state.notifications.filter(n => !n.read).length;

  const [globalSearch, setGlobalSearch] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const searchResults = globalSearch.length > 0 ? {
    people: state.users.filter(u => u.name.toLowerCase().includes(globalSearch.toLowerCase())),
    groups: state.groups.filter(g => g.name.toLowerCase().includes(globalSearch.toLowerCase())),
  } : null;

  return (
    <div className="h-14 border-b bg-card text-card-foreground flex items-center justify-between px-6 shrink-0 relative z-50">
      {/* Global Search Bar */}
      <div className="flex-1 max-w-2xl relative mx-auto">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search for messages, people, or groups..."
            className="w-full pl-10 pr-10 py-2 bg-muted/40 dark:bg-muted/10 border-none rounded-xl text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
            value={globalSearch}
            onChange={(e) => {
              setGlobalSearch(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
          />
          {globalSearch && (
            <button 
              className="absolute right-3 top-1/2 -translate-y-1/2"
              onClick={() => setGlobalSearch('')}
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Global Search Results Dropdown */}
        {showSearchResults && searchResults && (globalSearch.length > 0) && (
          <div className="absolute top-full left-0 w-full mt-2 bg-card text-card-foreground rounded-xl shadow-2xl border border-border p-4 max-h-[400px] overflow-y-auto animate-in fade-in slide-in-from-top-2">
            {searchResults.people.length === 0 && searchResults.groups.length === 0 ? (
              <p className="text-center py-4 text-muted-foreground text-sm">No results found for "{globalSearch}"</p>
            ) : (
              <div className="space-y-4">
                {searchResults.people.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">People</h4>
                    <div className="space-y-1">
                      {searchResults.people.map(u => (
                        <div 
                          key={u.id} 
                          className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg cursor-pointer"
                          onClick={() => {
                            dispatch({ 
                              type: 'SET_ACTIVE_CONVERSATION', 
                              payload: { type: 'dm', id: [state.currentUser?.id, u.id].sort().join('_'), name: u.name, avatar: u.avatar } 
                            });
                            setShowSearchResults(false);
                            setGlobalSearch('');
                          }}
                        >
                          <Avatar name={u.name} src={u.avatar} size="sm" status={u.status} showStatus />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{u.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{u.department}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {searchResults.groups.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Groups</h4>
                    <div className="space-y-1">
                      {searchResults.groups.map(g => (
                        <div 
                          key={g.id} 
                          className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg cursor-pointer"
                          onClick={() => {
                            dispatch({ 
                              type: 'SET_ACTIVE_CONVERSATION', 
                              payload: { type: 'group', id: g.id, name: g.name, avatar: g.avatar } 
                            });
                            setShowSearchResults(false);
                            setGlobalSearch('');
                          }}
                        >
                          <div className="h-8 w-8 rounded bg-secondary flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {g.name[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{g.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{g.members.length} members</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Side Icons */}
      <div className="flex items-center gap-2">
        {state.currentUser?.role === 'admin' && (
          <button 
            onClick={onCreateUser}
            className="p-2 hover:bg-muted rounded-full transition-all text-muted-foreground hover:text-primary flex items-center gap-2 px-3"
          >
            <UserPlus className="h-4 w-4" />
            <span className="text-xs font-semibold">New Member</span>
          </button>
        )}

        <Popover>
          <PopoverTrigger asChild>
            <button className="p-2 hover:bg-muted rounded-full transition-all text-muted-foreground hover:text-secondary relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 min-w-[20px] px-1 bg-secondary text-[10px] flex items-center justify-center border-2 border-card">
                  {unreadCount}
                </Badge>
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0 rounded-xl overflow-hidden bg-card border-border" align="end">
            <div className="p-4 border-b flex justify-between items-center bg-card text-card-foreground">
              <h3 className="font-bold text-sm">Notifications</h3>
              <button 
                className="text-xs text-primary font-semibold hover:underline"
                onClick={() => dispatch({ type: 'MARK_NOTIFICATIONS_READ' })}
              >
                Mark all as read
              </button>
            </div>
            <div className="max-h-[300px] overflow-y-auto">
              {state.notifications.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground text-sm">No new notifications</p>
              ) : (
                state.notifications.map(n => (
                  <div key={n.id} className={cn('p-4 hover:bg-muted transition-all cursor-pointer border-b last:border-b-0', !n.read && 'bg-primary/5')}>
                    <p className="text-sm font-medium">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{new Date(n.timestamp).toLocaleTimeString()}</p>
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>

        <Avatar name={state.currentUser?.name || ''} src={state.currentUser?.avatar} size="sm" />
      </div>
    </div>
  );
};

export default TopBar;
