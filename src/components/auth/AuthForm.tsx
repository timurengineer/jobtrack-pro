import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/common/Logo';
import { Tag } from '@/components/common/Badges';
import { GithubIcon, GoogleIcon } from '@/components/common/BrandIcons';
import { authService } from '@/services/auth.service';
import { errorMessage } from '@/lib/errors';
import { ROUTES, STATUS_META } from '@/lib/constants';

interface AuthFormProps {
  title: string;
  description?: string;
  showOAuth?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const PREVIEW = ['applied', 'technical_interview', 'offer'] as const;

/** Shared, Notion-style centered layout for all auth pages, including OAuth buttons. */
export function AuthForm({ title, description, showOAuth = true, children, footer }: AuthFormProps) {
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(null);

  const oauth = async (provider: 'google' | 'github') => {
    setOauthLoading(provider);
    try {
      await authService.signInWithOAuth(provider);
    } catch (err) {
      toast.error(errorMessage(err));
      setOauthLoading(null);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="flex h-14 items-center px-5 sm:px-8">
        <Link to={ROUTES.home} className="rounded-md focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
      </header>

      <main className="flex flex-1 justify-center px-5 pb-10 pt-[6vh] sm:pt-[10vh]">
        <div className="w-full max-w-[340px]">
          <div className="mb-5 flex flex-wrap gap-1.5" aria-hidden>
            {PREVIEW.map((s) => (
              <Tag key={s} color={STATUS_META[s].color} dot>
                {STATUS_META[s].label}
              </Tag>
            ))}
          </div>
          <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight">{title}</h1>
          {description && <p className="mt-1.5 text-[15px] text-muted-foreground">{description}</p>}

          <div className="mt-7 space-y-5">
            {showOAuth && (
              <>
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-full text-foreground"
                    onClick={() => oauth('google')}
                    loading={oauthLoading === 'google'}
                    disabled={!!oauthLoading}
                  >
                    {oauthLoading !== 'google' && <GoogleIcon />} Continue with Google
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-full text-foreground"
                    onClick={() => oauth('github')}
                    loading={oauthLoading === 'github'}
                    disabled={!!oauthLoading}
                  >
                    {oauthLoading !== 'github' && <GithubIcon />} Continue with GitHub
                  </Button>
                </div>
                <div className="relative text-center text-xs text-muted-foreground">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-border" aria-hidden />
                  <span className="relative bg-background px-3">or</span>
                </div>
              </>
            )}

            {children}
            {footer && <div className="text-sm text-muted-foreground">{footer}</div>}
          </div>
        </div>
      </main>

      <footer className="flex items-center justify-center gap-1.5 px-5 pb-6 text-xs text-muted-foreground">
        <Lock className="h-3 w-3" aria-hidden /> Private by default. Your data is protected with row-level security.
      </footer>
    </div>
  );
}
