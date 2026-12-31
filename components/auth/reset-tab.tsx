'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { AuthInput } from '@/components/ui/auth-input';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import {
  handleResetPasswordStep,
  steps,
  initialState,
} from '@/lib/api/auth/reset-password';

import { Spinner } from '@/components/ui/spinner';

export default function ResetTab() {
  const [state, formAction, isPending] = useActionState(
    handleResetPasswordStep,
    initialState
  );
  const activeStep = state.errors
    ? state.step
    : Math.min(state.step, steps.length);

  const resetSteps = () => window.location.reload();

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full mb-4">
        <Progress value={Math.min(100, ((activeStep + 1) * 100) / 3)} />
        <p className="text-sm">
          {
            [
              '1/3 · Email',
              '2/3 · Verify code',
              '3/3 · New password',
              'Complete',
            ][activeStep]
          }
        </p>
      </div>
      {/* Fixed height container for the form content */}
      <div className="min-h-[280px] max-w-xs w-full">
        {activeStep === 0 && (
          <form action={formAction} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              For eligible local accounts. We’ll email a six-digit code.
            </p>
            <AuthInput
              name="email"
              label="Email"
              type="text"
              error={state.errors?.email?.[0]}
              required
            />
            {state.errors?.general && (
              <p role="alert" className="text-sm text-destructive">
                {state.errors.general[0]}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Working…' : 'Email me a code'}
            </Button>
          </form>
        )}

        {activeStep === 1 && (
          <form
            action={formAction}
            className="space-y-4 flex flex-col items-center"
          >
            <input type="hidden" name="email" value={state.email || ''} />
            <p>Enter the six-digit code sent to {state.email}</p>
            <button type="button" className="underline" onClick={resetSteps}>
              Change email or request another code
            </button>
            <InputOTP
              aria-label="Verification code"
              pattern="[0-9]*"
              minLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={6}
              name="otp"
            >
              <InputOTPGroup>
                {[...Array(6)].map((_, i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {state.errors?.otp && (
              <p role="alert" className="text-sm text-destructive mt-2">
                {state.errors.otp[0]}
              </p>
            )}
            {state.errors?.general && (
              <p role="alert" className="text-sm text-destructive">
                {state.errors.general[0]}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Working…' : 'Verify code'}
            </Button>
          </form>
        )}

        {activeStep === 2 && (
          <form action={formAction} className="space-y-4">
            <AuthInput
              name="newPassword"
              label="New password · 12–128 bytes"
              type="password"
              error={state.errors?.newPassword?.[0]}
              required
            />
            <AuthInput
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              error={state.errors?.confirmPassword?.[0]}
              required
            />
            {state.errors?.general && (
              <p role="alert" className="text-sm text-destructive">
                {state.errors.general[0]}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Working…' : 'Reset Password'}
            </Button>
          </form>
        )}

        {activeStep === steps.length && (
          <div className="text-center space-y-4">
            <h2 className="text-sm">Password reset successfully!</h2>
            <Button onClick={resetSteps}>Back to sign in</Button>
          </div>
        )}
      </div>
    </div>
  );
}
