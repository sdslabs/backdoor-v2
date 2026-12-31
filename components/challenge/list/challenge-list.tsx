'use client';

import { InstanceChallengeCard } from '@/components/instance/instance-challenge-card';
import { ChallengeTag } from '@/lib/types';
import { useChallengeParams } from '@/lib/hooks/use-challenge-params';
import { ChallengePagination } from './challenge-pagination';
import { useSuspenseQuery, useQuery } from '@tanstack/react-query';
import { allChallengesMetadataQuery } from '@/lib/api/challenge';
import { userInstancesQuery } from '@/lib/api/instances';
import { InstanceResponse } from '@/lib/types/instance';
import { useRouter, useSearchParams } from 'next/navigation';

const PAGE_SIZE = 12;

const ChallengeList = () => {
  const { data: challenges } = useSuspenseQuery(allChallengesMetadataQuery());
  const {
    data: userInstances,
    isPending,
    isError,
    refetch,
  } = useQuery({
    ...userInstancesQuery(),
    refetchInterval: 30000,
  });

  const router = useRouter();
  const searchParams = useSearchParams();
  const { tag, status, difficulty, page } = useChallengeParams();

  const instanceMap = new Map<string, InstanceResponse>();
  userInstances?.forEach((instance) => {
    instanceMap.set(instance.challenge_name, instance);
  });

  const instancedChallenges = challenges?.filter((c) => c.isInstanced) ?? [];

  const filteredChallenges = instancedChallenges.filter(
    ({ tags, solveStatus, difficulty: challengeDifficulty }) => {
      return (
        (tag === 'all' || tags.includes(tag as ChallengeTag)) &&
        (status === 'all' || solveStatus === status) &&
        (!difficulty ||
          difficulty === 'all' ||
          difficulty === challengeDifficulty)
      );
    }
  );

  if (isPending) return <p role="status">Checking active instances…</p>;
  if (isError)
    return (
      <button onClick={() => refetch()}>
        Instance status unavailable · Retry
      </button>
    );
  const current = Math.min(
    page,
    Math.max(1, Math.ceil(filteredChallenges.length / PAGE_SIZE))
  );
  const paginatedChallenges = filteredChallenges?.slice(
    (current - 1) * PAGE_SIZE,
    current * PAGE_SIZE
  );

  const totalPages = Math.ceil((filteredChallenges?.length || 0) / PAGE_SIZE);

  const handleChallengeClick = (challengeName: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('instance', challengeName);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  if (filteredChallenges?.length === 0) {
    return (
      <div className="col-span-full">
        <div className="text-center text-muted-foreground">
          No challenges match.{' '}
          <button
            className="underline"
            onClick={() => router.replace(window.location.pathname)}
          >
            Clear filters
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <p role="status" className="mb-2 text-sm text-muted-foreground">
        {filteredChallenges.length} matching · Page {current}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-1">
        {paginatedChallenges?.map((challenge, i) => (
          <InstanceChallengeCard
            key={i}
            {...challenge}
            instance={instanceMap.get(challenge.name)}
            onClick={() => handleChallengeClick(challenge.name)}
          />
        ))}
      </div>
      {filteredChallenges && filteredChallenges.length > PAGE_SIZE && (
        <ChallengePagination totalPages={totalPages} />
      )}
    </>
  );
};

export { ChallengeList };
