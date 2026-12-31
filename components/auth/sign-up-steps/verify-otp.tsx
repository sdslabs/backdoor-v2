import React, { useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { handleOtpVerification } from '@/lib/api/auth/sign-up';
import { useEmailStore } from '@/lib/stores/email-store';
import { useStepper } from '@/components/ui/stepper';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';

const VerifyOtp = () => {
  const [state, formAction, isPending] = useActionState(
    handleOtpVerification,
    null
  );
  const stepper = useStepper();
  const { email } = useEmailStore();

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message);
      stepper.nextStep();
    }
  }, [state, stepper]);

  return (
    <form action={formAction} className="space-y-4 flex flex-col items-center">
      <input type="hidden" name="email" value={email} />
      <p>Enter the six-digit code sent to {email}</p>
      <button
        type="button"
        className="underline"
        onClick={() => stepper.prevStep()}
      >
        Change email or request another code
      </button>
      <InputOTP
        aria-label="Verification code"
        pattern="[0-9]*"
        minLength={6}
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        defaultValue={state?.inputs?.otp}
        maxLength={6}
        name="otp"
      >
        <InputOTPGroup>
          {[...Array(6)].map((_, i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {state?.errors?.email && (
        <p role="alert" className="text-sm text-destructive">
          {state.errors.email}
        </p>
      )}
      {state?.errors?.otp && (
        <p role="alert" className="text-sm text-destructive mt-2">
          {state.errors.otp}
        </p>
      )}
      {state?.errors?.general && (
        <p role="alert" className="text-sm text-destructive">
          {state.errors.general}
        </p>
      )}
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Working…' : 'Verify code'}
      </Button>
    </form>
  );
};

export { VerifyOtp };
