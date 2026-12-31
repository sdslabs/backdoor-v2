'use client';

import { useChallengeParams } from '@/lib/hooks/use-challenge-params';
import { ChallengeTag } from '@/lib/types';
import { cn } from '@/lib/utils';

const TAGS: ChallengeTag[] = [
  'all',
  'general',
  'web',
  'forensics',
  'pwn',
  'rev',
  'crypto',
  'osint',
];

const ChallengeTagsSidebar = () => {
  const { tag: selectedTag, updateTag } = useChallengeParams();
  return (
    <div className="md:w-36 md:pr-4 md:sticky top-0 h-full">
      <div className="md:h-16 flex items-center md:justify-end">
        <h3 className="tracking-widest text-foreground uppercase text-xs">
          Categories
        </h3>
      </div>
      <div className="flex flex-wrap md:flex-col gap-1 md:gap-4">
        {TAGS.map((tag) => (
          <button
            aria-pressed={selectedTag === tag}
            key={tag}
            onClick={() => updateTag(tag)}
            className={cn(
              'min-h-9 px-2 flex flex-col justify-center uppercase text-sm text-right border-r-1',
              'transition-all duration-150 cursor-pointer',
              selectedTag === tag
                ? 'text-foreground border-r-2 border-primary font-bold'
                : 'text-muted-foreground border-muted-foreground font-medium hover:border-secondary-foreground hover:text-secondary-foreground'
            )}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
};

export { ChallengeTagsSidebar };
