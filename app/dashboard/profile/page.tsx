import { Profile } from '@/components/profile';
import { getCurrentUser } from '@/lib/api/profile/actions';

export default async function DashboardProfilePage() {
  return <Profile editable user={await getCurrentUser()} />;
}
