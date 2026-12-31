'use client';

import {
  Bookmark,
  DownloadIcon,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DifficultyRating } from '@/components/ui/difficulty-rating';
import {
  useSuspenseQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { challengeDownloadAssets, challengeQuery } from '@/lib/api/challenge';
import { HintButtons } from '@/components/challenge/details/hint-button-with-modal';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { submissionsByChallengeTableQuery } from '@/lib/api/submissions';
import { InstanceControlPanel } from './instance-control-panel';
import {
  userInstanceByChallengeQuery,
  checkSolution,
} from '@/lib/api/instances';
import { toast } from 'sonner';

const InstanceChallengeModalContent: React.FC<{ challengeName: string }> = ({
  challengeName,
}) => {
  const [tab, setTab] = useState('details');
  const { data: challenge } = useSuspenseQuery(challengeQuery(challengeName));
  const {
    data: submissions,
    isError: solveError,
    refetch: retrySolves,
  } = useQuery({
    ...submissionsByChallengeTableQuery({
      challengeId: challenge.id,
      limit: 1000,
    }),
    enabled: tab === 'solvers',
  });
  const {
    data: instance,
    isPending,
    isError,
    refetch: refetchInstance,
  } = useQuery({
    ...userInstanceByChallengeQuery(challengeName),
    refetchInterval: 10000,
  });

  const solvers = (submissions?.data ?? [])
    .filter((submission) => submission.correct)
    .map((submission) => ({
      username: submission.username,
      solvedAt: submission.solvedAt,
    }));

  if (!challenge) {
    return <div className="text-red-500">Challenge not found</div>;
  }

  const hasActiveInstance = instance && instance.instance_id;

  return (
    <div className="bg-accent text-secondary-foreground px-4 pb-4 pt-2 max-w-4xl w-full font-sans">
      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="mb-2 bg-transparent p-0 h-auto border-b border-border justify-start rounded-none">
          <TabsTrigger
            value="details"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent bg-transparent px-1 sm:px-4 text-xs sm:text-sm pb-2 shadow-none"
          >
            Challenge
          </TabsTrigger>
          <TabsTrigger
            value="instance"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent bg-transparent px-1 sm:px-4 text-xs sm:text-sm pb-2 shadow-none"
          >
            Instance
          </TabsTrigger>
          <TabsTrigger
            value="solvers"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent bg-transparent px-1 sm:px-4 text-xs sm:text-sm pb-2 shadow-none"
          >
            {challenge.solvesNumber} Solves
          </TabsTrigger>
        </TabsList>

        {/* Challenge Details Tab */}
        <TabsContent value="details" className="space-y-4">
          <div className="flex flex-wrap gap-2 justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-display">{challenge.name}</h2>
            </div>
            <div className="flex items-center">
              <span className="pr-2 border-r border-muted-foreground text-sm">
                {challenge.points} points
              </span>
              <span className="pl-2">
                <DifficultyRating difficulty={challenge.difficulty} />
              </span>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap mb-4">
            {challenge.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>

          <p className="text-accent-foreground">{challenge.description}</p>

          {challenge.assets.length > 0 && (
            <div>
              {challenge.assets.map((asset) => (
                <button
                  key={asset}
                  className="flex items-center hover:underline"
                  onClick={async () => {
                    try {
                      await challengeDownloadAssets(challenge.name, asset);
                    } catch {
                      toast.error('Download failed. Try again.');
                    }
                  }}
                >
                  Download {asset}
                  <DownloadIcon size={16} />
                </button>
              ))}
            </div>
          )}

          {challenge.hints.length > 0 && (
            <HintButtons hints={challenge.hints} />
          )}

          <Button onClick={() => setTab('instance')}>
            {hasActiveInstance
              ? 'Manage instance and check solution'
              : 'View instance options'}
          </Button>
        </TabsContent>

        {/* Instance Tab */}
        <TabsContent
          forceMount
          value="instance"
          className="data-[state=inactive]:hidden space-y-4"
        >
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Instance Management</h3>
            <p className="text-muted-foreground text-sm">
              {hasActiveInstance
                ? 'Connect with SSH, complete the task and check your solution.'
                : 'Start an instance to get your SSH command.'}
            </p>
          </div>
          {isPending ? (
            <p role="status">Checking session…</p>
          ) : isError ? (
            <button onClick={() => refetchInstance()}>
              Session unavailable · Retry
            </button>
          ) : challenge.solveStatus && !instance ? (
            <p>Challenge solved</p>
          ) : (
            <InstanceControlPanel
              challengeName={challengeName}
              challengeId={challenge.id}
              instance={instance || null}
              onInstanceChange={() => refetchInstance()}
              onSolve={() => refetchInstance()}
            />
          )}
        </TabsContent>

        {/* Solvers Tab */}
        <TabsContent value="solvers" className="mt-0">
          <div className="max-h-[60vh] overflow-y-auto">
            {solveError ? (
              <button onClick={() => retrySolves()}>
                Unable to load solves · Retry
              </button>
            ) : !submissions ? (
              <p>Loading solves…</p>
            ) : solvers.length > 0 ? (
              <div role="list" className="divide-y divide-border">
                {solvers.map((solver, index) => (
                  <div
                    role="listitem"
                    key={`${solver.username}-${index}`}
                    className="flex items-center justify-between py-3 px-2 hover:bg-accent/50 transition-colors"
                  >
                    <span className="font-medium">{solver.username}</span>
                    <span className="text-sm text-muted-foreground">
                      {solver.solvedAt.toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                        timeZone: 'UTC',
                        timeZoneName: 'short',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground">No solvers yet</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { InstanceChallengeModalContent };
