'use client';
import { Pager } from '@/components/ui/pager';
import { useChallengeParams } from '@/lib/hooks/use-challenge-params';
export function ChallengePagination({ totalPages }: { totalPages: number }) {
  const { page, updatePage } = useChallengeParams();
  return <Pager page={page} total={totalPages} go={updatePage} />;
}
