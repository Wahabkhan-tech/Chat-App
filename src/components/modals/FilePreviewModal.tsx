
"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import Modal from '../ui/Modal';
import { Button } from '@/components/ui/button';
import { FileText, FileSpreadsheet, FilePieChart, Download, X, ChevronLeft, ChevronRight, File, Video, Archive, Search } from 'lucide-react';

const FilePreviewModal: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [page, setPage] = useState(1);
  const totalPages = 12;

  if (state.activeModal !== 'filePreview' || !state.modalData) return null;

  const file = state.modalData;
  const handleClose = () => {
    setPage(1);
    dispatch({ type: 'CLOSE_MODAL' });
  };

  const renderPreviewContent = () => {
    switch (file.fileType) {
      case 'pdf':
        return (
          <div className="flex flex-col items-center gap-6 py-8">
            <div className="w-[80%] aspect-[3/4] bg-white border shadow-inner flex items-center justify-center relative">
               <div className="absolute top-4 left-4 right-4 h-4 bg-muted/50 rounded" />
               <div className="space-y-3 w-[70%]">
                 <div className="h-2 bg-muted/30 rounded w-full" />
                 <div className="h-2 bg-muted/30 rounded w-5/6" />
                 <div className="h-2 bg-muted/30 rounded w-full" />
                 <div className="h-2 bg-muted/30 rounded w-4/6" />
               </div>
               <span className="absolute bottom-4 text-[10px] text-muted-foreground font-bold">PAGE {page}</span>
            </div>
          </div>
        );
      case 'xlsx':
        return (
          <div className="p-4 h-full overflow-hidden">
            <div className="border rounded-lg overflow-hidden bg-white h-full flex flex-col">
               <div className="grid grid-cols-5 bg-muted/30 border-b">
                 {['A', 'B', 'C', 'D', 'E'].map(c => <div key={c} className="p-2 text-[10px] font-bold text-center border-r last:border-r-0">{c}</div>)}
               </div>
               <div className="flex-1 overflow-y-auto">
                 {Array.from({ length: 50 }).map((_, i) => (
                   <div key={i} className="grid grid-cols-5 border-b last:border-b-0">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <div key={j} className="p-2 h-8 border-r last:border-r-0 text-[10px] text-muted-foreground">
                          {Math.random() > 0.7 ? (Math.random() * 1000).toFixed(0) : ''}
                        </div>
                      ))}
                   </div>
                 ))}
               </div>
            </div>
          </div>
        );
      case 'video':
        return (
          <div className="flex items-center justify-center h-full bg-black">
             <video 
              src={file.previewUrl} 
              controls 
              autoPlay 
              className="max-h-full max-w-full"
            />
          </div>
        );
      case 'archive':
        return (
          <div className="p-8 space-y-6">
            <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/10 rounded-xl">
               <Archive className="h-6 w-6 text-primary" />
               <div>
                 <h4 className="font-bold text-sm">Archive Contents</h4>
                 <p className="text-[10px] text-muted-foreground uppercase font-bold">Read-only preview</p>
               </div>
            </div>
            <div className="space-y-2">
               {['index.html', 'styles.css', 'app.js', 'assets/', 'package.json'].map(f => (
                 <div key={f} className="flex items-center justify-between p-3 bg-card border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                       {f.endsWith('/') ? <File className="h-4 w-4 text-blue-400" /> : <FileText className="h-4 w-4 text-muted-foreground" />}
                       <span className="text-sm font-medium">{f}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase">FILE</span>
                 </div>
               ))}
            </div>
            <div className="p-4 bg-muted/30 rounded-xl text-center">
               <p className="text-xs text-muted-foreground italic">Archives are preview-only. Download to access full content.</p>
            </div>
          </div>
        );
      case 'docx':
      case 'txt':
        return (
          <div className="p-8 bg-white border m-8 min-h-[500px] shadow-sm">
             <h2 className="text-xl font-bold mb-6">{file.fileName.split('.')[0]}</h2>
             <div className="space-y-4">
               {Array.from({ length: 15 }).map((_, i) => (
                 <p key={i} className="text-sm text-foreground/70 leading-relaxed">
                   Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                 </p>
               ))}
             </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full py-20">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-6">
               <Search className="h-10 w-10 text-muted-foreground opacity-30" />
            </div>
            <h3 className="text-lg font-bold">Preview not available</h3>
            <p className="text-sm text-muted-foreground mt-1">This file type cannot be previewed. Download to view.</p>
            <Button className="mt-8 gap-2 bg-primary text-white hover:bg-primary/90 rounded-xl px-8" onClick={() => dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.fileName}...`, type: 'info' } })}>
              <Download className="h-4 w-4" /> Download File
            </Button>
          </div>
        );
    }
  };

  const getIcon = () => {
    switch (file.fileType) {
      case 'pdf': return <FileText className="h-5 w-5 text-red-500" />;
      case 'xlsx': return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
      case 'pptx': return <FilePieChart className="h-5 w-5 text-orange-500" />;
      case 'video': return <Video className="h-5 w-5 text-primary" />;
      case 'archive': return <Archive className="h-5 w-5 text-purple-500" />;
      default: return <File className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <Modal isOpen={true} onClose={handleClose} maxWidth="max-w-4xl">
      <div className="h-[85vh] flex flex-col bg-muted/20">
        <div className="p-4 border-b bg-card flex items-center justify-between shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-muted rounded-xl">{getIcon()}</div>
             <div>
               <h3 className="text-sm font-bold truncate max-w-[240px] md:max-w-md">{file.fileName}</h3>
               <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{file.fileSize}</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 gap-2 rounded-xl border-border hidden sm:flex" onClick={() => dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.fileName}...`, type: 'info' } })}>
              <Download className="h-4 w-4" /> Download
            </Button>
            <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide relative bg-muted/10">
          {renderPreviewContent()}
        </div>

        {file.fileType === 'pdf' && (
          <div className="p-4 border-t bg-card flex items-center justify-center gap-6 shrink-0">
             <Button variant="ghost" size="icon" disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft /></Button>
             <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Page {page} of {totalPages}</span>
             <Button variant="ghost" size="icon" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight /></Button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default FilePreviewModal;
