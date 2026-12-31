'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { InstanceChallengeModalContent } from './instance-challenge-modal-content';
import { Suspense, useRef, useEffect } from 'react';
import { ChallengeModalContentSkeleton } from '@/components/challenge/skeletons/challenge-modal-content-skeleton';

const InstanceChallengeModal: React.FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const challengeName = searchParams.get('instance');

  const last = useRef('');
  useEffect(() => {
    if (challengeName) last.current = challengeName;
  }, [challengeName]);
  const handleClose = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('instance');
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <Dialog
      open={!!challengeName}
      onOpenChange={(open) => !open && handleClose()}
    >
      <DialogContent
        onCloseAutoFocus={(ev) => {
          ev.preventDefault();
          (
            document.querySelector<HTMLElement>(
              '[data-task="' + CSS.escape(last.current) + '"]'
            ) ?? document.querySelector<HTMLElement>('[aria-current=page]')
          )?.focus();
        }}
        className="p-0 pt-10 sm:max-w-4xl overflow-auto"
      >
        <DialogTitle className="sr-only">
          {challengeName || 'Instance Challenge'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Instance challenge details and controls
        </DialogDescription>
        {challengeName && (
          <Suspense fallback={<ChallengeModalContentSkeleton />}>
            <InstanceChallengeModalContent challengeName={challengeName} />
          </Suspense>
        )}
      </DialogContent>
    </Dialog>
  );
};

export { InstanceChallengeModal };
