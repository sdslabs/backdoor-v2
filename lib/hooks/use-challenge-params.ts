import { useSearchParams, useRouter } from 'next/navigation';
import {
  ChallengeTag,
  ChallengeDifficultyFilter,
  ChallengeSolveStatus,
} from '@/lib/types';

export function useChallengeParams() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const name = searchParams.get('name');
  const tag = (searchParams.get('tag') || 'all') as ChallengeTag;
  const status = (searchParams.get('status') || 'all') as ChallengeSolveStatus;
  const difficulty = (searchParams.get('difficulty') ||
    'all') as ChallengeDifficultyFilter;
  const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1);

  const updateParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (key !== 'page') params.delete('page');
    params.set(key, value);
    router.push(`?${params.toString()}`);
  };

  return {
    name,
    tag,
    status,
    difficulty,
    page,
    updateName: (value: string) => updateParams('name', value),
    updateTag: (value: ChallengeTag) => updateParams('tag', value),
    updateStatus: (value: ChallengeSolveStatus) =>
      updateParams('status', value),
    updateDifficulty: (value: ChallengeDifficultyFilter) =>
      updateParams('difficulty', value),
    updatePage: (value: number) =>
      updateParams('page', String(Math.floor(value))), // Just in case trying to pass a float lol.
  };
}
