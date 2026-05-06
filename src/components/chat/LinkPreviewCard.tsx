"use client";

import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LinkMetadata {
  url: string;
  title: string;
  description?: string;
  image?: string;
  domain: string;
}

interface LinkPreviewCardProps {
  metadata: LinkMetadata;
  className?: string;
}

const LinkPreviewCard: React.FC<LinkPreviewCardProps> = ({ metadata, className }) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(metadata.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div 
      onClick={handleClick}
      className={cn(
        "mt-3 bg-card border border-border rounded-xl overflow-hidden cursor-pointer hover:border-primary/30 hover:shadow-lg transition-all group max-w-[420px] animate-in fade-in slide-in-from-top-1",
        className
      )}
    >
      {metadata.image && (
        <div className="relative aspect-video bg-muted overflow-hidden border-b border-border">
          <img 
            src={metadata.image} 
            alt={metadata.title} 
            className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
        </div>
      )}
      
      <div className="p-4 space-y-1.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="p-1 bg-muted rounded-md shrink-0 ring-1 ring-border/50">
            <Globe className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate">
            {metadata.domain}
          </p>
        </div>
        
        <h4 className="text-sm font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors leading-tight">
          {metadata.title}
        </h4>
        
        {metadata.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed italic opacity-80">
            {metadata.description}
          </p>
        )}
        
        <div className="flex items-center justify-end pt-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-1 group-hover:translate-y-0 duration-300">
          <div className="flex items-center gap-1.5 text-[9px] font-bold text-primary uppercase tracking-widest px-2 py-1 bg-primary/5 rounded-full border border-primary/10">
            <span>View Resource</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkPreviewCard;
