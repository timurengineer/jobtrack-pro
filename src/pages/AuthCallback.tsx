import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ROUTES } from '@/lib/constants';
import { FullScreenLoader } from '@/components/common/PageSkeleton';
import { Button } from '@/components/ui/button';

/**
 * OAuth / email-verification / password-recovery landing page.
 * supabase-js (detectSessionInUrl + PKCE) exchanges the ?code automatically;
 * we wait for the session and then route the user onward.
 */
export default function AuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const urlError = params.get('error_description') ?? hash.get('error_description') ?? params.get('error');
    if (urlError) {
      setError(urlError.replace(/\+/g, ' '));
      return;
    }

    const next = params.get('next');
    const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : ROUTES.dashboard;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      navigate(safeNext, { replace: true });
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        done = true;
        navigate(ROUTES.resetPassword, { replace: true });
      } else if (session) finish();
    });

    supabase.auth.getSession().then(({ data, error: err }) => {
      if (err) setError(err.message);
      else if (data.session) finish();
    });

    const timeout = setTimeout(() => {
      if (!done) setError('We could not complete sign-in. The link may have expired — please try again.');
    }, 10_000);

    return () => {
      clearTimeout(timeout);
      sub.subscription.unsubscribe();
    };
  }, [params, navigate]);

  if (!error) return <FullScreenLoader />;

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div role="alert" className="w-full max-w-sm space-y-4 rounded-xl border bg-card p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" aria-hidden />
        </div>
        <p className="font-semibold">Authentication failed</p>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button asChild className="w-full">
          <Link to={ROUTES.login}>Back to login</Link>
        </Button>
      </div>
    </div>
  );
}
