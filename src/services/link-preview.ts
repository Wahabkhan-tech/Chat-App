
'use server';

import { LinkMetadata } from '@/components/chat/LinkPreviewCard';

/**
 * Fetches Open Graph metadata for a given URL.
 * Since this is a prototype, we use a robust simulation for enterprise links
 * but logic can be extended with a real scraper like 'open-graph-scraper'.
 */
export async function getLinkMetadata(url: string): Promise<LinkMetadata | null> {
  try {
    const domain = new URL(url).hostname.replace('www.', '');
    
    // In a real app, you would fetch the HTML and parse <meta> tags here.
    // For this prototype, we'll return consistent metadata for demo links 
    // and generated metadata for others.
    
    const demoMetadata: Record<string, Partial<LinkMetadata>> = {
      'figma.com': {
        title: 'Mawby Brand Design System — Figma',
        description: 'Global brand colors, typography, and component library for Mawby Technologies.',
        image: 'https://picsum.photos/seed/figma/600/400',
      },
      'github.com': {
        title: 'mawbytec/core-app — Main Repository',
        description: 'Central workspace for Mawby Teams Chat engine. 12 open Pull Requests.',
        image: 'https://picsum.photos/seed/github/600/400',
      },
      'linear.app': {
        title: 'Q2 Sprint Planning — Linear',
        description: 'Tracking engineering progress for Q2 feature roadmap.',
        image: 'https://picsum.photos/seed/linear/600/400',
      },
      'docs.google.com': {
        title: 'Enterprise Q2 KPI Tracker — Sheets',
        description: 'Internal performance metrics and department targets for 2024.',
        image: 'https://picsum.photos/seed/google/600/400',
      }
    };

    const result = demoMetadata[domain] || {
      title: `${domain.charAt(0).toUpperCase() + domain.slice(1).split('.')[0]} Resource`,
      description: 'Shared external resource for Mawby Technologies team members.',
      image: `https://picsum.photos/seed/${domain}/600/400`,
    };

    return {
      url,
      domain,
      ...result
    };
  } catch (error) {
    console.error('Metadata fetch failed:', error);
    return null;
  }
}
