import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TagsInput } from '@/components/common/TagsInput';
import { RichTextEditor } from '@/components/notes/RichTextEditor';
import { INTERVIEW_TYPES, INTERVIEW_TYPE_LABELS } from '@/lib/constants';
import { interviewSchema, type InterviewFormValues, type InterviewInput } from '@/lib/validators';
import type { Interview } from '@/types';

interface InterviewFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  interview?: Interview | null;
  onSubmit: (values: InterviewInput) => Promise<unknown>;
}

const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

export function InterviewForm({ open, onOpenChange, interview, onSubmit }: InterviewFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        {open && <Body interview={interview ?? null} onSubmit={onSubmit} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function Body({ interview, onSubmit, onDone }: { interview: Interview | null; onSubmit: InterviewFormProps['onSubmit']; onDone: () => void }) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<InterviewFormValues, unknown, InterviewInput>({
    resolver: zodResolver(interviewSchema),
    defaultValues: {
      interview_type: interview?.interview_type ?? 'phone',
      interview_date: interview ? format(new Date(interview.interview_date), "yyyy-MM-dd'T'HH:mm") : '',
      duration: interview?.duration ?? 60,
      timezone: interview?.timezone ?? localTz,
      interviewer_names: interview?.interviewer_names ?? [],
      location: interview?.location ?? '',
      meeting_url: interview?.meeting_url ?? '',
      preparation_notes: interview?.preparation_notes ?? '',
      feedback: interview?.feedback ?? '',
    },
  });

  const submit = async (values: InterviewInput) => {
    try {
      await onSubmit(values);
      onDone();
    } catch {
      /* toast shown by mutation */
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle>{interview ? 'Edit interview' : 'Schedule interview'}</DialogTitle>
        <DialogDescription>A reminder is created automatically one day before the interview.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="interview_type"
          render={({ field }) => (
            <FormField id="i-type" label="Interview type" error={errors.interview_type?.message} required noClone>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="i-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INTERVIEW_TYPES.map((t) => <SelectItem key={t} value={t}>{INTERVIEW_TYPE_LABELS[t]}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
          )}
        />
        <FormField id="i-date" label="Date & time" error={errors.interview_date?.message} required>
          <Input type="datetime-local" {...register('interview_date')} />
        </FormField>
        <FormField id="i-duration" label="Duration (minutes)" error={errors.duration?.message}>
          <Input type="number" min={5} max={1440} step={5} {...register('duration')} />
        </FormField>
        <FormField id="i-tz" label="Timezone" error={errors.timezone?.message}>
          <Input {...register('timezone')} />
        </FormField>
        <FormField id="i-location" label="Location" error={errors.location?.message}>
          <Input placeholder="Office address" {...register('location')} />
        </FormField>
        <FormField id="i-url" label="Meeting URL" error={errors.meeting_url?.message}>
          <Input type="url" placeholder="https://meet.google.com/…" {...register('meeting_url')} />
        </FormField>
      </div>
      <Controller
        control={control}
        name="interviewer_names"
        render={({ field }) => (
          <FormField id="i-names" label="Interviewer names" error={errors.interviewer_names?.message}>
            <TagsInput value={field.value ?? []} onChange={field.onChange} placeholder="Type a name and press Enter" />
          </FormField>
        )}
      />
      <Controller
        control={control}
        name="preparation_notes"
        render={({ field }) => (
          <FormField id="i-prep" label="Preparation notes" error={errors.preparation_notes?.message}>
            <RichTextEditor value={field.value as string} onChange={field.onChange} minHeight={90} placeholder="Topics to review, questions to ask…" />
          </FormField>
        )}
      />
      <Controller
        control={control}
        name="feedback"
        render={({ field }) => (
          <FormField id="i-feedback" label="Feedback" error={errors.feedback?.message}>
            <RichTextEditor value={field.value as string} onChange={field.onChange} minHeight={90} placeholder="How did it go?" />
          </FormField>
        )}
      />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{interview ? 'Save' : 'Schedule'}</Button>
      </DialogFooter>
    </form>
  );
}
