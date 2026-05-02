
"use client";

import React from 'react';
import { FileIcon, FileText, FileSpreadsheet, FileImage, Download, FilePieChart } from 'lucide-react';
import { FileType } from '@/mock/messages';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface FileCardProps {
  name: string;
  type: FileType;
  size: string;
  previewUrl?: string;
  className?: string;
}

const FileCard: React.FC<FileCardProps> = ({ name, type, size, previewUrl, className }) => {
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

  const handleDownload = () => {
    toast({
      title: "Downloading...",
      description: `Preparing ${name} for download.`,
    });
  };

  return (
    <div className={cn('bg-white border rounded-xl overflow-hidden shadow-sm max-w-sm', className)}>
      {type === 'image' && previewUrl && (
        <div className="h-40 w-full overflow-hidden bg-muted">
          <img src={previewUrl} alt={name} className="h-full w-full object-cover" />
        </div>
      )}
      <div className="p-3 flex items-center gap-3">
        <div className="shrink-0 p-2 bg-muted rounded-lg">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate text-foreground">{name}</p>
          <p className="text-xs text-muted-foreground">{size}</p>
        </div>
        <button 
          onClick={handleDownload}
          className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-primary"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default FileCard;
