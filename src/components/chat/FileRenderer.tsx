
"use client";

import React from 'react';
import { MessageFile } from '@/mock/messages';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Search, Download, Play, FileText, FileSpreadsheet, FilePieChart, Archive, FileIcon, Video } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import FileCard from '../ui/FileCard';

interface FileRendererProps {
  files: MessageFile[];
  messageId: string;
  senderId: string;
  timestamp: string;
}

const FileRenderer: React.FC<FileRendererProps> = ({ files, messageId, senderId, timestamp }) => {
  const { dispatch } = useAppContext();

  if (files.length === 0) return null;

  const openLightbox = (idx: number) => {
    const images = files.filter(f => f.type === 'image');
    dispatch({ 
      type: 'OPEN_LIGHTBOX', 
      payload: { 
        items: images.map(img => ({ id: img.url, url: img.url, fileName: img.name, timestamp, senderId })), 
        index: idx 
      } 
    });
  };

  const renderSingleFile = (file: MessageFile) => {
    switch (file.type) {
      case 'image':
        return (
          <div className="relative max-w-[320px] aspect-video bg-muted rounded-xl overflow-hidden group cursor-pointer" onClick={() => openLightbox(0)}>
            <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button variant="secondary" size="sm" className="h-8 w-8 p-0 rounded-full shadow-lg"><Search className="h-4 w-4" /></Button>
              <Button variant="secondary" size="sm" className="h-8 w-8 p-0 rounded-full shadow-lg" onClick={(e) => { e.stopPropagation(); dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.name}...`, type: 'info' } }); }}><Download className="h-4 w-4" /></Button>
            </div>
          </div>
        );
      case 'video':
        return (
          <div className="relative max-w-[320px] aspect-video bg-black rounded-xl overflow-hidden group cursor-pointer" onClick={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'filePreview', data: { fileName: file.name, fileType: 'video', fileSize: file.size, previewUrl: file.url } } })}>
             <div className="absolute inset-0 flex items-center justify-center">
               <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center transition-transform group-hover:scale-110">
                 <Play className="h-6 w-6 text-white fill-white" />
               </div>
             </div>
             <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/60 rounded text-[10px] text-white font-bold">0:15</div>
          </div>
        );
      default:
        return (
          <FileCard 
            name={file.name} 
            type={file.type as any} 
            size={file.size} 
            messageId={messageId}
            showActionsInBubble
            onView={() => dispatch({ type: 'OPEN_MODAL', payload: { type: 'filePreview', data: { fileName: file.name, fileType: file.type, fileSize: file.size, previewUrl: file.url } } })}
          />
        );
    }
  };

  if (files.length === 1) {
    return renderSingleFile(files[0]);
  }

  const visibleFiles = files.slice(0, 4);
  const remainingCount = files.length - 4;

  return (
    <div className={cn(
      "grid gap-2 overflow-hidden rounded-xl",
      files.length === 2 ? "grid-cols-2 max-w-[400px]" : "grid-cols-2 max-w-[400px]"
    )}>
      {visibleFiles.map((file, idx) => (
        <div key={idx} className="relative aspect-square bg-muted group overflow-hidden cursor-pointer rounded-lg flex items-center justify-center" onClick={() => {
           if (file.type === 'image') openLightbox(idx);
           else dispatch({ type: 'OPEN_MODAL', payload: { type: 'filePreview', data: { fileName: file.name, fileType: file.type, fileSize: file.size, previewUrl: file.url } } });
        }}>
          {file.type === 'image' ? (
             <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
          ) : file.type === 'video' ? (
             <Video className="h-8 w-8 text-muted-foreground" />
          ) : (
             <FileIcon className="h-8 w-8 text-muted-foreground" />
          )}
          
          {idx === 3 && remainingCount > 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-lg font-bold">
              +{remainingCount} more
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FileRenderer;
