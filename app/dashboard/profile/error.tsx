'use client';
export default function ProfileError({ reset }: { reset: () => void }) {
  return (
    <main className="p-8">
      <p role="alert">Profile unavailable. Your scores could not be loaded.</p>
      <button className="underline" onClick={() => reset()}>
        Retry
      </button>
    </main>
  );
}
