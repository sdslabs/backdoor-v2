import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import LoginTab from '@/components/auth/login-tab';
import SignupTab from '@/components/auth/signup-tab';
import ResetTab from '@/components/auth/reset-tab';

const TABS = [
  { value: 'login', label: 'Sign in', Component: LoginTab },
  { value: 'signup', label: 'Register', Component: SignupTab },
  { value: 'reset', label: 'Recovery', Component: ResetTab },
];

export default function HomePage() {
  return (
    <section className="min-h-dvh py-8 flex flex-col items-center justify-start gap-5 sm:pt-[8vh]">
      <div className="space-y-4 text-center">
        <h1 className="text-5xl font-display text-primary">Hydra</h1>
        <p className="text-xl italic">Diagnose and repair Linux servers</p>
        <p className="text-sm text-muted-foreground">
          Use SSH to solve challenges and earn points.
        </p>
      </div>
      <div className="w-full max-w-sm px-4">
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="flex gap-2 w-full">
            {TABS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className="cursor-pointer">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map(({ value, Component }) => (
            <TabsContent
              key={value}
              value={value}
              forceMount
              className="mt-4 data-[state=inactive]:hidden"
            >
              <Component />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
