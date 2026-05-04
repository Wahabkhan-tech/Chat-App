"use client";

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import Modal from '../ui/Modal';
import { Button } from '@/components/ui/button';
import { FileText, FileSpreadsheet, FilePieChart, Download, X, ChevronLeft, ChevronRight, File } from 'lucide-react';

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
          <div className="p-4 h-full">
            <div className="border rounded-lg overflow-hidden bg-white h-full">
               <div className="grid grid-cols-5 bg-muted/30 border-b">
                 {['A', 'B', 'C', 'D', 'E'].map(c => <div key={c} className="p-2 text-[10px] font-bold text-center border-r last:border-r-0">{c}</div>)}
               </div>
               {Array.from({ length: 15 }).map((_, i) => (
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
        );
      case 'docx':
        return (
          <div className="p-8 bg-white border m-8 min-h-[500px] shadow-sm">
             <h2 className="text-xl font-bold mb-6">{file.fileName.split('.')[0]}</h2>
             <div className="space-y-4">
               {Array.from({ length: 10 }).map((_, i) => (
                 <p key={i} className="text-sm text-foreground/70 leading-relaxed">
                   Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                 </p>
               ))}
             </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full py-20 opacity-50">
            <File className="h-24 w-24 mb-4" />
            <p className="text-sm">Preview not available for this file type</p>
          </div>
        );
    }
  };

  const getIcon = () => {
    switch (file.fileType) {
      case 'pdf': return <FileText className="h-5 w-5 text-red-500" />;
      case 'xlsx': return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
      case 'pptx': return <FilePieChart className="h-5 w-5 text-orange-500" />;
      default: return <File className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <Modal isOpen={true} onClose={handleClose} maxWidth="max-w-4xl">
      <div className="h-[80vh] flex flex-col bg-muted/20">
        <div className="p-4 border-b bg-card flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             {getIcon()}
             <div>
               <h3 className="text-sm font-bold">{file.fileName}</h3>
               <p className="text-[10px] text-muted-foreground uppercase font-bold">{file.fileSize}</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 gap-2 rounded-xl" onClick={() => dispatch({ type: 'ADD_TOAST', payload: { message: `⬇ Downloading ${file.fileName}...`, type: 'info' } })}>
              <Download className="h-4 w-4" /> Download
            </Button>
            <button onClick={handleClose} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {renderPreviewContent()}
        </div>

        {file.fileType === 'pdf' && (
          <div className="p-4 border-t bg-card flex items-center justify-center gap-6 shrink-0">
             <Button variant="ghost" size="icon" disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft /></Button>
             <span className="text-xs font-bold uppercase tracking-widest">Page {page} of {totalPages}</span>
             <Button variant="ghost" size="icon" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight /></Button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default FilePreviewModal;
