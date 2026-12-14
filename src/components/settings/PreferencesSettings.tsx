import { KanbanSquare, Monitor, Moon, Sun, Table2, CalendarDays } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUpdatePreferences } from '@/hooks/useProfile';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';
import type { AppTheme, DefaultView, ProfileRow } from '@/types';
import type { Language } from '@/lib/i18n';

function Row({ label, description, htmlFor, children }: { label: string; description?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <Label htmlFor={htmlFor} className="text-sm font-medium">{label}</Label>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="sm:min-w-[260px] sm:max-w-[320px]">{children}</div>
    </div>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; icon: typeof Sun }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="grid grid-cols-3 gap-1 rounded-lg border bg-muted p-1" role="radiogroup" aria-label={label}>
      {options.map(({ value: v, label: l, icon: Icon }) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            value === v ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden /> {l}
        </button>
      ))}
    </div>
  );
}

export function PreferencesSettings({ profile }: { profile: ProfileRow }) {
  const update = useUpdatePreferences();
  const setTheme = useUIStore((s) => s.setTheme);
  const setLanguage = useUIStore((s) => s.setLanguage);
  const setApplicationsView = useUIStore((s) => s.setApplicationsView);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferences</CardTitle>
        <CardDescription>Changes are saved automatically.</CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        <Row label="Default view" description="Which view opens on the Applications page">
          <Segmented<DefaultView>
            label="Default view"
            value={profile.default_view}
            onChange={(v) => {
              setApplicationsView(v);
              update.mutate({ default_view: v });
            }}
            options={[
              { value: 'kanban', label: 'Kanban', icon: KanbanSquare },
              { value: 'table', label: 'Table', icon: Table2 },
              { value: 'calendar', label: 'Calendar', icon: CalendarDays },
            ]}
          />
        </Row>
        <Row label="Theme" description="System follows your device setting">
          <Segmented<AppTheme>
            label="Theme"
            value={profile.theme}
            onChange={(v) => {
              setTheme(v);
              update.mutate({ theme: v });
            }}
            options={[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
              { value: 'system', label: 'System', icon: Monitor },
            ]}
          />
        </Row>
        <Row label="Language" htmlFor="pref-lang">
          <Select
            value={profile.language === 'uz' ? 'uz' : 'en'}
            onValueChange={(v) => {
              setLanguage(v as Language);
              update.mutate({ language: v as Language });
            }}
          >
            <SelectTrigger id="pref-lang"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="uz">O'zbekcha</SelectItem>
            </SelectContent>
          </Select>
        </Row>
        <Row label="Email notifications" description="Reminders and daily summaries by email (requires an email provider in Edge Functions)" htmlFor="pref-email">
          <div className="flex sm:justify-end">
            <Switch id="pref-email" checked={profile.email_notifications} onCheckedChange={(v) => update.mutate({ email_notifications: v })} />
          </div>
        </Row>
        <Row label="Reminder frequency" description="Minimum days between repeated no-response alerts for the same application" htmlFor="pref-freq">
          <div className="flex items-center gap-2">
            <Input
              id="pref-freq"
              type="number"
              min={1}
              max={30}
              defaultValue={profile.reminder_frequency}
              key={profile.reminder_frequency}
              onBlur={(e) => {
                const v = Math.min(30, Math.max(1, Number(e.target.value) || 3));
                e.target.value = String(v);
                if (v !== profile.reminder_frequency) update.mutate({ reminder_frequency: v });
              }}
            />
            <span className="text-sm text-muted-foreground">days</span>
          </div>
        </Row>
      </CardContent>
    </Card>
  );
}
