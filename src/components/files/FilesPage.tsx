
"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { FileText, FileSpreadsheet, FileImage, Download, Search, ExternalLink, File, MessageSquare, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const FilesPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pdf' | 'image' | 'xlsx' | 'pptx'>('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filteredFiles = state.sharedFiles.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || file.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="h-5 w-5 text-red-500" />;
      case 'xlsx': return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
      case 'pptx': return <File className="h-5 w-5 text-orange-500" />;
      case 'image': return <FileImage className="h-5 w-5 text-accent" />;
      default: return <FileText className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const handleDownload = (file: any) => {
    setDownloadingId(file.id);
    setTimeout(() => {
      setDownloadingId(null);
      dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.name}...`, type: 'info' } });
    }, 600);
  };

  const handleGoToConversation = (conversationId: string) => {
    // 1. Try to find if it's a group
    const group = state.groups.find(g => g.id === conversationId);
    if (group) {
      dispatch({ 
        type: 'SET_ACTIVE_CONVERSATION', 
        payload: { type: 'group', id: group.id, name: group.name, avatar: group.avatar } 
      });
      return;
    }
    
    // 2. Try to find if it's a DM
    const ids = conversationId.split('_');
    const otherUserId = ids.find(id => id !== state.currentUser?.id);
    const user = state.users.find(u => u.id === otherUserId);
    
    if (user) {
      dispatch({ 
        type: 'SET_ACTIVE_CONVERSATION', 
        payload: { type: 'dm', id: conversationId, name: user.name, avatar: user.avatar } 
      });
    }
  };

  return (
    <div className="flex-1 bg-background p-8 overflow-y-auto scrollbar-hide animate-in fade-in duration-500">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-headline text-foreground tracking-tight">Shared Content Repository</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Browse and manage all documents shared across your workspace conversations.</p>
        </div>

        <div className="bg-card p-4 rounded-2xl border border-border shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search files by name..." 
              className="pl-10 border-none bg-muted/50 dark:bg-muted/20 rounded-xl h-11"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full md:w-auto scrollbar-hide">
            <Button 
              variant={activeFilter === 'all' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('all')}
              className={cn("text-xs font-bold rounded-lg px-4 h-9", activeFilter === 'all' ? "bg-primary text-white" : "text-muted-foreground")}
            >
              All Files
            </Button>
            <Button 
              variant={activeFilter === 'pdf' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('pdf')}
              className={cn("text-xs font-bold rounded-lg px-4 h-9", activeFilter === 'pdf' ? "bg-primary text-white" : "text-muted-foreground")}
            >
              PDFs
            </Button>
            <Button 
              variant={activeFilter === 'image' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('image')}
              className={cn("text-xs font-bold rounded-lg px-4 h-9", activeFilter === 'image' ? "bg-primary text-white" : "text-muted-foreground")}
            >
              Images
            </Button>
            <Button 
              variant={activeFilter === 'xlsx' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setActiveFilter('xlsx')}
              className={cn("text-xs font-bold rounded-lg px-4 h-9", activeFilter === 'xlsx' ? "bg-primary text-white" : "text-muted-foreground")}
            >
              Spreadsheets
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredFiles.map(file => (
            <div key={file.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl hover:border-primary/30 transition-all group flex flex-col shadow-sm">
              {file.type === 'image' && file.previewUrl ? (
                <div className="h-40 bg-muted relative overflow-hidden cursor-pointer" onClick={() => dispatch({ type: 'OPEN_LIGHTBOX', payload: { items: [{ id: file.id, url: file.previewUrl, fileName: file.name, timestamp: file.timestamp, senderId: file.uploadedBy }], index: 0 } })}>
                  <img src={file.previewUrl} alt={file.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="secondary" size="icon" className="rounded-full shadow-lg h-10 w-10"><ExternalLink className="h-5 w-5" /></Button>
                  </div>
                </div>
              ) : (
                <div className={cn(
                  "h-40 flex items-center justify-center transition-colors relative",
                  file.type === 'pdf' ? 'bg-red-500/5' : file.type === 'xlsx' ? 'bg-green-500/5' : 'bg-muted/30'
                )}>
                  <div className="scale-[2.5]">{getFileIcon(file.type)}</div>
                  <div className="absolute top-3 right-3">
                    <Badge variant="outline" className="text-[10px] uppercase font-bold bg-white/80 dark:bg-black/20 backdrop-blur-sm border-border">{file.type}</Badge>
                  </div>
                </div>
              )}
              
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-sm font-bold text-foreground leading-tight line-clamp-2 pr-2">{file.name}</h3>
                </div>
                
                <div className="space-y-3 mt-auto">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                    <span>{file.size}</span>
                    <span>{format(new Date(file.timestamp), 'MMM d, yyyy')}</span>
                  </div>
                  
                  <div className="flex gap-2 pt-3 border-t border-border/50">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 text-[10px] h-9 gap-2 uppercase tracking-wider font-bold border-border rounded-xl hover:bg-primary/5 hover:text-primary transition-all"
                      onClick={() => handleGoToConversation(file.conversationId)}
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      View Chat
                    </Button>
                    <Button 
                      variant="default" 
                      size="sm" 
                      disabled={downloadingId === file.id}
                      className="bg-primary hover:bg-primary/90 text-white h-9 w-9 p-0 rounded-xl shadow-lg shadow-primary/20"
                      onClick={() => handleDownload(file)}
                    >
                      {downloadingId === file.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredFiles.length === 0 && (
            <div className="col-span-full py-32 text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="w-48 h-48 bg-muted rounded-full flex items-center justify-center mb-8 shadow-inner">
                 <Search className="h-20 w-20 text-muted-foreground opacity-20" />
              </div>
              <h3 className="text-2xl font-bold font-headline text-foreground">No matching files found</h3>
              <p className="text-muted-foreground max-w-sm mt-3 font-medium">We couldn't find any documents or media matching your search criteria. Try a different term or clear filters.</p>
              <Button variant="outline" className="mt-8 border-border h-11 px-8 rounded-xl font-bold" onClick={() => { setSearchQuery(''); setActiveFilter('all'); }}>Clear All Filters</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilesPage;
