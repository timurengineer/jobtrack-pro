import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addDays, format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { REMINDER_TYPES, REMINDER_TYPE_LABELS } from '@/lib/constants';
import { reminderSchema, type ReminderFormValues, type ReminderInput } from '@/lib/validators';
import type { Reminder } from '@/types';

interface ReminderFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationId: string | null;
  reminder?: Reminder | null;
  onSubmit: (values: ReminderInput) => Promise<unknown>;
}

export function ReminderForm({ open, onOpenChange, applicationId, reminder, onSubmit }: ReminderFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open && <Body applicationId={applicationId} reminder={reminder ?? null} onSubmit={onSubmit} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function Body({ applicationId, reminder, onSubmit, onDone }: { applicationId: string | null; reminder: Reminder | null; onSubmit: ReminderFormProps['onSubmit']; onDone: () => void }) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<ReminderFormValues, unknown, ReminderInput>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      application_id: applicationId,
      reminder_type: reminder?.reminder_type ?? 'follow_up',
      reminder_date: format(reminder ? new Date(reminder.reminder_date) : addDays(new Date(), 3), "yyyy-MM-dd'T'HH:mm"),
      message: reminder?.message ?? '',
    },
  });

  const submit = async (values: ReminderInput) => {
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
        <DialogTitle>{reminder ? 'Edit reminder' : 'New reminder'}</DialogTitle>
        <DialogDescription>You'll get an in-app notification (and email, if enabled) at this time.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="reminder_type"
          render={({ field }) => (
            <FormField id="r-type" label="Type" error={errors.reminder_type?.message} noClone>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="r-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {REMINDER_TYPES.filter((t) => t !== 'interview').map((t) => <SelectItem key={t} value={t}>{REMINDER_TYPE_LABELS[t]}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
          )}
        />
        <FormField id="r-date" label="Remind me at" error={errors.reminder_date?.message} required>
          <Input type="datetime-local" {...register('reminder_date')} />
        </FormField>
      </div>
      <FormField id="r-message" label="Message" error={errors.message?.message} required>
        <Input placeholder="Follow up with the recruiter" {...register('message')} />
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{reminder ? 'Save' : 'Create reminder'}</Button>
      </DialogFooter>
    </form>
  );
}
