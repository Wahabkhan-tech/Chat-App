
"use client";

import React, { useState } from 'react';
import { FileIcon, FileText, FileSpreadsheet, FileImage, Download, FilePieChart, Eye, Loader2, Search } from 'lucide-react';
import { FileType } from '@/mock/messages';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

interface FileCardProps {
  name: string;
  type: FileType;
  size: string;
  previewUrl?: string;
  className?: string;
  showActionsInBubble?: boolean;
  messageId?: string;
  onView?: () => void;
}

const FileCard: React.FC<FileCardProps> = ({ name, type, size, previewUrl, className, showActionsInBubble, messageId, onView }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const { dispatch } = useAppContext();

  const getIcon = () => {
    switch (type) {
      case 'pdf': return <FileText className="h-8 w-8 text-red-500" />;
      case 'xlsx': return <FileSpreadsheet className="h-8 w-8 text-green-600" />;
      case 'docx': return <FileText className="h-8 w-8 text-blue-600" />;
      case 'pptx': return <FilePieChart className="h-8 w-8 text-orange-500" />;
      case 'image': return <FileImage className="h-8 w-8 text-accent" />;
      default: return <FileIcon className="h-8 w-8 text-gray-500" />;
    }
  };

  const getThemeColor = () => {
    switch (type) {
      case 'pdf': return 'border-red-500/20 bg-red-500/5';
      case 'xlsx': return 'border-green-500/20 bg-green-500/5';
      case 'docx': return 'border-blue-500/20 bg-blue-500/5';
      case 'pptx': return 'border-orange-500/20 bg-orange-500/5';
      case 'image': return 'border-accent/20 bg-accent/5';
      default: return 'border-border bg-muted/5';
    }
  };

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      toast({
        title: "⬇ Downloading...",
        description: `Preparing ${name} for download.`,
      });
    }, 400);
  };

  const handlePreview = () => {
    if (type === 'image') {
      onView?.();
      return;
    }
    dispatch({ 
      type: 'OPEN_MODAL', 
      payload: { 
        type: 'filePreview', 
        data: { fileName: name, fileType: type, fileSize: size } 
      } 
    });
  };

  return (
    <div className={cn(
      'bg-card border rounded-2xl overflow-hidden shadow-sm max-w-[320px] transition-all group',
      getThemeColor(),
      className
    )}>
      {type === 'image' && previewUrl && (
        <div className="h-48 w-full overflow-hidden bg-muted relative group/img">
          <img src={previewUrl} alt={name} className="h-full w-full object-cover transition-transform duration-500 group-hover/img:scale-105" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-3">
             <Button variant="secondary" size="sm" className="rounded-xl h-9 gap-2 shadow-lg" onClick={handlePreview}>
               <Search className="h-4 w-4" /> View
             </Button>
             <Button variant="secondary" size="sm" className="rounded-xl h-9 gap-2 shadow-lg" onClick={handleDownload} disabled={isDownloading}>
               {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
               Download
             </Button>
          </div>
        </div>
      )}
      
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="shrink-0 p-2 bg-card border rounded-xl shadow-sm">
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate text-foreground">{name}</p>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">{size}</p>
          </div>
        </div>

        {showActionsInBubble && (
          <div className="flex gap-2 pt-3 border-t border-border/50">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 h-8 text-[10px] font-bold uppercase tracking-wider rounded-lg gap-1.5"
              onClick={handlePreview}
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              className="flex-1 h-8 text-[10px] font-bold uppercase tracking-wider rounded-lg gap-1.5 bg-primary hover:bg-primary/90"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              {isDownloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Download
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileCard;
