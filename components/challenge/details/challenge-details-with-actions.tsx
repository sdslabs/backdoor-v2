'use client';

import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import {
  challengeDetailsQuery,
  manageChallengeByName,
} from '@/lib/api/challenge';
import {
  DownloadIcon,
  PenIcon,
  PowerIcon,
  PowerOffIcon,
  TrashIcon,
} from 'lucide-react';
import { DifficultyRating } from '@/components/ui/difficulty-rating';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { HintButtons } from '@/components/challenge/details/hint-button-with-modal';

const ChallengeDetailsWithActions = ({ name }: { name: string }) => {
  const { data: challenge } = useSuspenseQuery(challengeDetailsQuery(name));
  const isDeployed = challenge.deployedStatus.toLowerCase() === 'deployed';

  return (
    <div className="bg-accent p-6 rounded-xl w-full space-y-2">
      {/* Header with actions */}
      <div className="flex flex-wrap items-center justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-2xl font-display">{challenge.name}</h2>
          <Badge variant={isDeployed ? 'primary' : 'default'}>
            {challenge.deployedStatus}
          </Badge>
        </div>
        {!isDeployed && (
          <Button
            onClick={async () => {
              try {
                const result = await manageChallengeByName({
                  name: challenge.name,
                  action: 'deploy',
                });
                toast(result.message);
              } catch {
                toast.error('Deployment failed');
              }
            }}
          >
            Deploy challenge
          </Button>
        )}
      </div>
      {/* Tags with metadata */}
      <div className="flex flex-wrap items-center justify-between mb-4">
        <div className="flex flex-wrap items-center gap-2">
          {challenge.tags.map((tag) => (
            <Badge key={tag} variant={'default'}>
              {tag}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap items-center">
          <span className="inline-flex gap-2 pr-2 border-r border-muted-foreground">
            <DifficultyRating difficulty={challenge.difficulty} />{' '}
            {challenge.difficulty}
          </span>
          <span className="px-2 border-r border-muted-foreground">
            {challenge.points} points
          </span>
          <span className="pl-2">{challenge.solvesNumber} solves</span>
        </div>
      </div>

      <p>{challenge.description}</p>

      {challenge.assets.length > 0 && (
        <div className="mb-6">
          {challenge.assets.map((asset) => (
            <div key={asset} className="flex flex-wrap items-center mb-2">
              <button
                className="underline"
                onClick={() => challengeDownloadAssets(challenge.name, asset)}
              >
                Download {asset}
              </button>
            </div>
          ))}
        </div>
      )}
      {challenge.hints.length > 0 && <HintButtons hints={challenge.hints} />}
    </div>
  );
};

export { ChallengeDetailsWithActions };
import { challengeDownloadAssets } from '@/lib/api/challenge';
