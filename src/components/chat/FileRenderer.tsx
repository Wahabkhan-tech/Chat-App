
"use client";

import React from 'react';
import { MessageFile } from '@/mock/messages';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Download, Play, FileIcon, Eye, Search } from 'lucide-react';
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

  if (!files || files.length === 0) return null;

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

  const openPreview = (file: MessageFile) => {
    dispatch({ 
      type: 'OPEN_MODAL', 
      payload: { 
        type: 'filePreview', 
        data: { 
          fileName: file.name, 
          fileType: file.type, 
          fileSize: file.size, 
          previewUrl: file.url,
          mimeType: file.mimeType 
        } 
      } 
    });
  };

  const renderSingleFile = (file: MessageFile) => {
    switch (file.type) {
      case 'image':
        return (
          <div className="relative max-w-[320px] rounded-xl overflow-hidden group cursor-pointer border border-border shadow-sm" onClick={() => openLightbox(0)}>
            <img src={file.url} alt={file.name} className="w-full h-auto object-contain max-h-[400px] transition-transform group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button variant="secondary" size="sm" className="h-8 w-8 p-0 rounded-full shadow-lg"><Eye className="h-4 w-4" /></Button>
              <Button variant="secondary" size="sm" className="h-8 w-8 p-0 rounded-full shadow-lg" onClick={(e) => { e.stopPropagation(); dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.name}...`, type: 'info' } }); }}><Download className="h-4 w-4" /></Button>
            </div>
          </div>
        );
      case 'video':
        return (
          <div className="relative max-w-[320px] aspect-video bg-black rounded-xl overflow-hidden group cursor-pointer border border-border shadow-lg" onClick={() => openPreview(file)}>
             <video 
               src={file.url} 
               className="w-full h-full object-cover opacity-80"
             />
             <div className="absolute inset-0 flex items-center justify-center">
               <div className="h-14 w-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center transition-transform group-hover:scale-110 group-hover:bg-white/30 border border-white/30">
                 <Play className="h-7 w-7 text-white fill-white ml-1" />
               </div>
             </div>
             <div className="absolute bottom-2 left-3 text-[10px] text-white font-bold bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm truncate max-w-[80%]">{file.name}</div>
          </div>
        );
      default:
        return (
          <FileCard 
            name={file.name} 
            type={file.type} 
            size={file.size} 
            previewUrl={file.url}
            messageId={messageId}
            showActionsInBubble
            onView={() => openPreview(file)}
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
    <div className="grid grid-cols-2 gap-2 max-w-[400px]">
      {visibleFiles.map((file, idx) => (
        <div key={idx} className="relative aspect-square bg-muted group overflow-hidden cursor-pointer rounded-xl flex items-center justify-center border border-border" onClick={() => {
           if (file.type === 'image') openLightbox(idx);
           else openPreview(file);
        }}>
          {file.type === 'image' ? (
             <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
          ) : file.type === 'video' ? (
             <div className="relative w-full h-full">
                <video src={file.url} className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <Play className="h-8 w-8 text-white fill-white opacity-80" />
                </div>
             </div>
          ) : (
             <div className="flex flex-col items-center gap-1">
               <FileIcon className="h-10 w-10 text-muted-foreground/60" />
               <span className="text-[10px] font-bold text-muted-foreground uppercase px-2 text-center truncate w-full">{file.name}</span>
             </div>
          )}
          
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
               <Eye className="h-4 w-4 text-white" />
            </div>
          </div>

          {idx === 3 && remainingCount > 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-lg font-bold backdrop-blur-[2px]">
              +{remainingCount}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FileRenderer;
