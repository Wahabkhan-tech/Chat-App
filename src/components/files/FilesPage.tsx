"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { FileText, FileSpreadsheet, FileImage, Download, Search, Filter, MoreHorizontal, ExternalLink, FileIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const FilesPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pdf' | 'image' | 'xlsx' | 'pptx'>('all');

  const filteredFiles = state.sharedFiles.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || file.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="h-5 w-5 text-red-500" />;
      case 'xlsx': return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
      case 'pptx': return <FileIcon className="h-5 w-5 text-orange-500" />;
      case 'image': return <FileImage className="h-5 w-5 text-accent" />;
      default: return <FileText className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const handleGoToConversation = (conversationId: string) => {
    // Attempt to find the group or user conversation
    const group = state.groups.find(g => g.id === conversationId);
    if (group) {
      dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: { type: 'group', id: group.id, name: group.name, avatar: group.avatar } });
      return;
    }
    
    // DM logic
    const userId = conversationId.split('_').find(id => id !== state.currentUser?.id);
    const user = state.users.find(u => u.id === userId);
    if (user) {
      dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: { type: 'dm', id: conversationId, name: user.name, avatar: user.avatar } });
    }
  };

  return (
    <div className="flex-1 bg-[#f9fafb] p-8 overflow-y-auto scrollbar-hide">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-headline text-foreground">Shared Workspace Files</h1>
            <p className="text-muted-foreground mt-1 text-sm">Central repository of all documents shared across your conversations.</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search files by name..." 
              className="pl-10 border-none bg-muted/50 rounded-xl"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full md:w-auto">
            <Button 
              variant={activeFilter === 'all' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('all')}
              className="text-xs font-bold"
            >
              All
            </Button>
            <Button 
              variant={activeFilter === 'pdf' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('pdf')}
              className="text-xs font-bold"
            >
              PDFs
            </Button>
            <Button 
              variant={activeFilter === 'image' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('image')}
              className="text-xs font-bold"
            >
              Images
            </Button>
            <Button 
              variant={activeFilter === 'xlsx' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('xlsx')}
              className="text-xs font-bold"
            >
              Spreadsheets
            </Button>
          </div>
        </div>

        {/* Grid View */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredFiles.map(file => (
            <div key={file.id} className="bg-white rounded-2xl border border-border overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all group flex flex-col">
              {file.type === 'image' && file.previewUrl ? (
                <div className="h-40 bg-muted relative overflow-hidden">
                  <img src={file.previewUrl} alt={file.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="secondary" size="icon" className="rounded-full shadow-lg"><ExternalLink className="h-4 w-4" /></Button>
                  </div>
                </div>
              ) : (
                <div className={cn(
                  "h-40 flex items-center justify-center transition-colors",
                  file.type === 'pdf' ? 'bg-red-50' : file.type === 'xlsx' ? 'bg-green-50' : 'bg-muted/30'
                )}>
                  <div className="scale-[2.5]">{getFileIcon(file.type)}</div>
                </div>
              )}
              
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-sm font-bold text-foreground truncate flex-1 pr-2">{file.name}</h3>
                  <Badge variant="outline" className="text-[9px] uppercase tracking-tighter shrink-0">{file.type}</Badge>
                </div>
                
                <div className="space-y-2 mt-auto">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                    <span>{file.size}</span>
                    <span>{format(new Date(file.timestamp), 'MMM d, yyyy')}</span>
                  </div>
                  
                  <div className="flex gap-2 pt-2 border-t mt-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 text-[10px] h-8 gap-2 uppercase tracking-wider font-bold"
                      onClick={() => handleGoToConversation(file.conversationId)}
                    >
                      <MessageSquare className="h-3 w-3" />
                      View Chat
                    </Button>
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="bg-primary hover:bg-primary/90 text-white h-8 w-8 p-0"
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredFiles.length === 0 && (
            <div className="col-span-full py-20 text-center flex flex-col items-center">
              <div className="w-48 h-48 bg-muted rounded-full flex items-center justify-center mb-6">
                 <Search className="h-16 w-16 text-muted-foreground opacity-20" />
              </div>
              <h3 className="text-xl font-bold font-headline">No files found</h3>
              <p className="text-muted-foreground max-w-xs mt-2">We couldn't find any files matching your search or filters.</p>
              <Button variant="outline" className="mt-6" onClick={() => { setSearchQuery(''); setActiveFilter('all'); }}>Clear Filters</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilesPage;
