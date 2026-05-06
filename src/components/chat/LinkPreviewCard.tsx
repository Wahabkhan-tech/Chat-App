
"use client";

import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LinkMetadata {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  domain: string;
}

interface LinkPreviewCardProps {
  metadata: LinkMetadata;
  className?: string;
}

const LinkPreviewCard: React.FC<LinkPreviewCardProps> = ({ metadata, className }) => {
  const handleClick = () => {
    window.open(metadata.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div 
      onClick={handleClick}
      className={cn(
        "mt-2 bg-card border border-border rounded-xl overflow-hidden cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group max-w-[400px]",
        className
      )}
    >
      {metadata.image && (
        <div className="relative aspect-video bg-muted overflow-hidden border-b border-border">
          <img 
            src={metadata.image} 
            alt={metadata.title} 
            className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        </div>
      )}
      
      <div className="p-3 space-y-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1 bg-muted rounded-md shrink-0">
            <Globe className="h-3 w-3 text-muted-foreground" />
          </div>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate">
            {metadata.domain}
          </p>
        </div>
        
        <h4 className="text-sm font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {metadata.title || metadata.url}
        </h4>
        
        {metadata.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed italic">
            {metadata.description}
          </p>
        )}
        
        <div className="flex items-center justify-end pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-1 text-[9px] font-bold text-primary uppercase tracking-tighter">
            <span>View Link</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkPreviewCard;
