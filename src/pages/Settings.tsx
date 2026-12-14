import { useSearchParams } from 'react-router-dom';
import { Settings2, ShieldCheck, User } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ProfileSettings } from '@/components/settings/ProfileSettings';
import { PreferencesSettings } from '@/components/settings/PreferencesSettings';
import { AccountSettings } from '@/components/settings/AccountSettings';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { useT } from '@/lib/i18n';

const TABS = ['profile', 'preferences', 'account'] as const;

export default function Settings() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? params.get('tab')! : 'profile';
  const { data: profile, isLoading, error, refetch } = useProfile();
  const { user } = useAuth();

  return (
    <div className="page-container max-w-5xl">
      <PageHeader icon="⚙️" title={t('settings.title')} description={t('settings.subtitle')} />
      <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })}>
        <TabsList>
          <TabsTrigger value="profile"><User /> Profile</TabsTrigger>
          <TabsTrigger value="preferences"><Settings2 /> Preferences</TabsTrigger>
          <TabsTrigger value="account"><ShieldCheck /> Account</TabsTrigger>
        </TabsList>
        {error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : isLoading || !profile ? (
          <Skeleton className="mt-4 h-[480px] rounded-lg" />
        ) : (
          <>
            <TabsContent value="profile"><ProfileSettings profile={profile} authEmail={user?.email ?? ''} /></TabsContent>
            <TabsContent value="preferences"><PreferencesSettings profile={profile} /></TabsContent>
            <TabsContent value="account"><AccountSettings /></TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
