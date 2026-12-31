import { BackgroundNotification } from '@/components/notification';
export default function Notify() {
  return (
    <section className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="text-2xl font-bold">Event announcement</h1>
      <p>Audience · All event participants</p>
      <BackgroundNotification />
    </section>
  );
}
