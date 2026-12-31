'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

export interface AuthInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  isValid?: boolean;
}

const AuthInput = React.forwardRef<HTMLInputElement, AuthInputProps>(
  (
    { className, type = 'text', label, error, isValid = false, ...props },
    ref
  ) => {
    const uid = React.useId(),
      id = props.id ?? uid;
    const [visible, show] = React.useState(false);
    const [invalid, setInvalid] = React.useState('');
    const warning = error || invalid;
    const email = props.name === 'email';
    const password = type === 'password';
    const hint = email
      ? 'email'
      : props.name === 'username'
        ? 'username'
        : props.name === 'fullName'
          ? 'name'
          : password
            ? 'new-password'
            : undefined;
    return (
      <div className="space-y-1">
        {label && <Label htmlFor={id}>{label}</Label>}
        <input
          id={id}
          type={email ? 'email' : password && visible ? 'text' : type}
          autoComplete={hint}
          aria-invalid={!!warning}
          aria-describedby={warning ? id + '-error' : undefined}
          onBlur={(ev) => {
            const el = ev.currentTarget;
            setInvalid(
              el.validity.typeMismatch
                ? 'Enter a valid email address.'
                : el.name === 'confirmPassword' &&
                    el.value !==
                      el.form?.querySelector<HTMLInputElement>(
                        '[name=password],[name=newPassword]'
                      )?.value
                  ? 'Passwords do not match'
                  : ''
            );
          }}
          onInput={() => setInvalid('')}
          className={cn(
            'flex h-10 w-full rounded-md border bg-background px-3 py-2 text-base ring-offset-background transition-colors duration-300 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
            error
              ? 'border-destructive ring-1 ring-destructive'
              : isValid
                ? 'border-green-500'
                : 'border-input focus-visible:ring-1 focus-visible:ring-primary',
            className
          )}
          ref={ref}
          {...props}
        />
        {password && (
          <button
            type="button"
            className="text-xs underline"
            onClick={() => show(!visible)}
          >
            {visible ? 'Hide' : 'Show'} {label?.toLowerCase()}
          </button>
        )}
        {warning && (
          <p
            role="alert"
            id={id + '-error'}
            className="text-xs text-destructive mt-1"
          >
            {warning}
          </p>
        )}
      </div>
    );
  }
);

AuthInput.displayName = 'AuthInput';

export { AuthInput };
