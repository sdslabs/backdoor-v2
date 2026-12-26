import { Navbar } from '@/components/ui/navbar';

export const dynamic = 'force-dynamic';
const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">{children}</div>
    </div>
  );
};

export default DashboardLayout;
