'use client';
import React, { useActionState, useEffect } from 'react';
import { AuthInput } from '../../ui/auth-input';
import { Spinner } from '../../ui/spinner';
import { Button } from '../../ui/button';
import { sendBackgroundNotificationsAction } from '@/lib/api/notifications';
import { toast } from 'sonner';

const BackgroundNotification = () => {
  const [title, setTitle] = React.useState(''),
    [body, setBody] = React.useState(''),
    [review, setReview] = React.useState(false),
    [receipt, setReceipt] = React.useState('');
  const [notificationState, action, isPending] = useActionState(
    sendBackgroundNotificationsAction,
    null
  );
  useEffect(() => {
    if (notificationState?.success === true) {
      setReceipt('Sent to all participants · ' + new Date().toUTCString());
      setTitle('');
      setBody('');
      setReview(false);
      toast.success(notificationState?.message);
    } else if (notificationState?.success === false) {
      toast.error(notificationState?.message);
    }
  }, [notificationState]);

  return (
    <div>
      <form
        onSubmit={(ev) => {
          if (!review) ev.preventDefault();
        }}
        action={action}
        className="space-y-4 w-full"
      >
        <AuthInput
          name="title"
          value={title}
          readOnly={review}
          onChange={(ev) => setTitle(ev.target.value)}
          label="Title"
          error={notificationState?.errors?.title}
          required
        />
        <label className="block">
          Message
          <textarea
            name="desc"
            readOnly={review}
            className="block w-full border rounded p-3"
            rows={5}
            required
            value={body}
            onChange={(ev) => setBody(ev.target.value)}
          />
        </label>
        <p role="alert">{notificationState?.errors?.desc}</p>
        {notificationState?.errors?.general && (
          <p className="text-sm text-destructive">
            {notificationState?.errors?.general}
          </p>
        )}
        {review ? (
          <>
            <article className="rounded border p-4 break-words">
              <h2>Preview · All participants</h2>
              <strong>{title}</strong>
              <p className="whitespace-pre-wrap">{body}</p>
            </article>
            <Button
              type="button"
              disabled={isPending}
              onClick={() => setReview(false)}
            >
              Edit
            </Button>{' '}
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Sending…' : 'Send to all participants'}
            </Button>
          </>
        ) : (
          <Button
            type="button"
            disabled={!title.trim() || !body.trim()}
            onClick={() => setReview(true)}
          >
            Review announcement
          </Button>
        )}
        <p role="status">{receipt}</p>
      </form>
    </div>
  );
};

export default BackgroundNotification;
