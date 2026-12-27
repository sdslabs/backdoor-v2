import { Profile } from '@/components/profile';
import { getUserProfile } from '@/lib/api/profile/actions';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = await getUserProfile(username);
  if (!user) notFound();
  return (
    <>
      <header className="border-b py-3 px-4">
        <Link href="/" className="font-display text-2xl text-primary">
          Hydra
        </Link>
      </header>
      <Profile user={user} />
    </>
  );
}
