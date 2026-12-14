import { Database } from 'lucide-react';
import { Logo } from './Logo';

export function SetupRequired() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg space-y-5 rounded-xl border bg-card p-6 shadow-sm">
        <Logo />
        <div className="flex items-start gap-3 rounded-lg bg-warning/10 p-4">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-semibold">Supabase is not configured</p>
            <p className="text-muted-foreground">
              Create a <code className="rounded bg-muted px-1">.env</code> file in the project root with your Supabase URL and anon key,
              then restart the dev server.
            </p>
          </div>
        </div>
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">
{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_APP_URL=http://localhost:5173`}
        </pre>
        <p className="text-xs text-muted-foreground">See README.md → “Supabase setup” for the full guide.</p>
      </div>
    </div>
  );
}
