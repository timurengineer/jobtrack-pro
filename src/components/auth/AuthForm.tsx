import { useState } from 'react';
import { CheckCircle2, KanbanSquare, LineChart, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/common/Logo';
import { GithubIcon, GoogleIcon } from '@/components/common/BrandIcons';
import { authService } from '@/services/auth.service';
import { errorMessage } from '@/lib/errors';

interface AuthFormProps {
  title: string;
  description?: string;
  showOAuth?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const FEATURES = [
  { icon: KanbanSquare, text: 'Kanban, table and calendar views of every application' },
  { icon: Bell, text: 'Interview and follow-up reminders so nothing slips' },
  { icon: LineChart, text: 'Analytics on response times, success rate and salaries' },
];

/** Shared split-screen layout for all auth pages, including OAuth buttons. */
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
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-blue-600 to-brand-violet p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <Logo className="relative text-white [&_span_span]:text-white" />
        <div className="relative space-y-6">
          <h2 className="text-4xl font-bold leading-tight">Your job search,<br />organized.</h2>
          <ul className="space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-white/90">
                <span className="mt-0.5 rounded-lg bg-white/15 p-1.5">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-sm text-white/80">
          <CheckCircle2 className="h-4 w-4" aria-hidden /> Private by default — your data is protected with row-level security.
        </p>
      </aside>

      <main className="flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-sm space-y-6">
          <Logo className="lg:hidden" />
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>

          {showOAuth && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Button type="button" variant="outline" onClick={() => oauth('google')} loading={oauthLoading === 'google'} disabled={!!oauthLoading}>
                  {oauthLoading !== 'google' && <GoogleIcon />} Google
                </Button>
                <Button type="button" variant="outline" onClick={() => oauth('github')} loading={oauthLoading === 'github'} disabled={!!oauthLoading}>
                  {oauthLoading !== 'github' && <GithubIcon />} GitHub
                </Button>
              </div>
              <div className="relative text-center text-xs uppercase text-muted-foreground">
                <span className="absolute inset-x-0 top-1/2 h-px bg-border" aria-hidden />
                <span className="relative bg-background px-2">or continue with email</span>
              </div>
            </>
          )}

          {children}
          {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
