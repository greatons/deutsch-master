import { AppShell } from '@/components/AppShell';
import { SiteFooter } from '@/components/SiteFooter';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      {children}
      <SiteFooter inApp />
    </AppShell>
  );
}
