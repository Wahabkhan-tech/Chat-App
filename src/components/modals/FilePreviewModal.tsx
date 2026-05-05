
"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import Modal from '../ui/Modal';
import { Button } from '@/components/ui/button';
import { FileText, FileSpreadsheet, FilePieChart, Download, X, File, Video, Archive, Search, AlertCircle } from 'lucide-react';

const FilePreviewModal: React.FC = () => {
  const { state, dispatch } = useAppContext();

  if (state.activeModal !== 'filePreview' || !state.modalData) return null;

  const file = state.modalData;
  const handleClose = () => {
    dispatch({ type: 'CLOSE_MODAL' });
  };

  const renderPreviewContent = () => {
    const url = file.previewUrl;
    
    switch (file.fileType) {
      case 'image':
        return (
          <div className="flex items-center justify-center h-full p-4">
            <img src={url} alt={file.fileName} className="max-h-full max-w-full object-contain rounded-lg shadow-2xl" />
          </div>
        );
      case 'video':
        return (
          <div className="flex items-center justify-center h-full bg-black">
             <video 
              src={url} 
              controls 
              autoPlay 
              className="max-h-full max-w-full"
            />
          </div>
        );
      case 'pdf':
        return (
          <div className="h-full w-full">
            <embed 
              src={url} 
              type="application/pdf" 
              className="h-full w-full"
            />
          </div>
        );
      case 'document':
      case 'docx':
      case 'txt':
        // For browsers that support direct text rendering, try iframe
        return (
          <div className="h-full w-full bg-white flex flex-col">
            <iframe 
              src={url} 
              className="flex-1 w-full border-none"
              title={file.fileName}
            />
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full py-20 text-center px-6">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-6">
               <AlertCircle className="h-10 w-10 text-muted-foreground opacity-30" />
            </div>
            <h3 className="text-xl font-bold font-headline">Preview not available</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
              This file type ({file.fileType?.toUpperCase()}) cannot be previewed directly in the browser. 
              Please download the file to view its full content.
            </p>
            <div className="flex gap-3 mt-8">
              <Button variant="outline" onClick={handleClose} className="rounded-xl px-8 font-bold">Close</Button>
              <Button className="gap-2 bg-primary text-white hover:bg-primary/90 rounded-xl px-8 font-bold shadow-lg shadow-primary/20" onClick={() => dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.fileName}...`, type: 'info' } })}>
                <Download className="h-4 w-4" /> Download File
              </Button>
            </div>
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
      case 'image': return <Search className="h-5 w-5 text-cyan-500" />;
      default: return <File className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <Modal isOpen={true} onClose={handleClose} maxWidth="max-w-5xl">
      <div className="h-[90vh] flex flex-col bg-card overflow-hidden">
        <div className="p-4 border-b bg-card/50 backdrop-blur-md flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-muted rounded-xl border border-border/40 shadow-sm">{getIcon()}</div>
             <div>
               <h3 className="text-sm font-bold truncate max-w-[200px] md:max-w-md">{file.fileName}</h3>
               <div className="flex items-center gap-2">
                 <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{file.fileSize}</span>
                 <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                 <span className="text-[10px] text-primary font-bold uppercase tracking-widest">{file.fileType}</span>
               </div>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 gap-2 rounded-xl border-border hidden sm:flex font-bold" onClick={() => dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.fileName}...`, type: 'info' } })}>
              <Download className="h-4 w-4" /> Download
            </Button>
            <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden relative bg-muted/20">
          {renderPreviewContent()}
        </div>
      </div>
    </Modal>
  );
};

export default FilePreviewModal;
