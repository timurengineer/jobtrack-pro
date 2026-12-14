import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { applicationsService } from '@/services/applications.service';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import { timeAgo, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';
import type { Application } from '@/types';
import { RichTextEditor } from './RichTextEditor';

type SaveState = 'idle' | 'dirty' | 'saving' | 'saved';

/** Notes tab: rich text with autosave (2s debounce), manual save and "last updated" timestamp. */
export function RichTextNotes({ application }: { application: Application }) {
  const [html, setHtml] = useState(application.notes ?? '');
  const [state, setState] = useState<SaveState>('idle');
  const [savedAt, setSavedAt] = useState<string>(application.updated_at);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const qc = useQueryClient();

  useEffect(() => {
    if (state === 'idle') setHtml(application.notes ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [application.notes]);

  const save = async (value: string) => {
    setState('saving');
    try {
      const updated = await applicationsService.updateNotes(application.id, value);
      qc.setQueryData(QUERY_KEYS.application(application.id), updated);
      qc.invalidateQueries({ queryKey: QUERY_KEYS.applications });
      qc.invalidateQueries({ queryKey: ['activity'] });
      setSavedAt(updated.updated_at);
      setState('saved');
    } catch (err) {
      setState('dirty');
      toast.error(`Could not save notes: ${errorMessage(err)}`);
    }
  };

  const onChange = (value: string) => {
    setHtml(value);
    setState('dirty');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(value), 2000);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle>Notes</CardTitle>
          <CardDescription title={formatDateTime(savedAt)}>
            Last updated {timeAgo(savedAt)}
          </CardDescription>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {state === 'saving' && <span className="inline-flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Saving…</span>}
            {state === 'saved' && <span className="inline-flex items-center gap-1 text-success"><Check className="h-3 w-3" /> Saved</span>}
            {state === 'dirty' && 'Unsaved changes'}
          </span>
          <Button
            size="sm"
            onClick={() => {
              clearTimeout(timer.current);
              save(html);
            }}
            disabled={state !== 'dirty'}
            loading={state === 'saving'}
          >
            <Save /> Save
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <RichTextEditor value={html} onChange={onChange} placeholder="Interview impressions, questions to ask, salary negotiation notes…" minHeight={260} aria-label="Application notes" />
      </CardContent>
    </Card>
  );
}
