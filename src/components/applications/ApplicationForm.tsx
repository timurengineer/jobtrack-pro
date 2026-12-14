import { useEffect, useState } from 'react';
import { Controller, useForm, type Control, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TagsInput } from '@/components/common/TagsInput';
import { RichTextEditor } from '@/components/notes/RichTextEditor';
import { FilePicker } from './FilePicker';
import { useCreateApplication, useUpdateApplication } from '@/hooks/useApplications';
import { useApplicationFormStore } from '@/store/applicationFormStore';
import { documentsService } from '@/services/documents.service';
import {
  APPLICATION_STATUSES,
  CURRENCIES,
  JOB_TYPES,
  JOB_TYPE_LABELS,
  LOCATION_TYPES,
  LOCATION_TYPE_LABELS,
  PRIORITIES,
  PRIORITY_META,
  QUERY_KEYS,
  SALARY_PERIODS,
  STATUS_META,
} from '@/lib/constants';
import { applicationFormSchema, type ApplicationFormOutput, type ApplicationFormValues } from '@/lib/validators';
import { errorMessage } from '@/lib/errors';
import { todayISO } from '@/lib/utils';
import type { Application, ApplicationStatus, DocumentType } from '@/types';

const NONE = '__none__';

function defaults(app: Application | null, status: ApplicationStatus): ApplicationFormValues {
  return {
    company_name: app?.company_name ?? '',
    position: app?.position ?? '',
    job_url: app?.job_url ?? '',
    company_website: app?.company_website ?? '',
    company_logo_url: app?.company_logo_url ?? '',
    location: app?.location ?? '',
    location_type: app?.location_type ?? '',
    salary_min: app?.salary_min ?? '',
    salary_max: app?.salary_max ?? '',
    salary_currency: app?.salary_currency ?? 'USD',
    salary_period: app?.salary_period ?? 'yearly',
    job_type: app?.job_type ?? '',
    status: app?.status ?? status,
    priority: app?.priority ?? 'medium',
    applied_date: app?.applied_date ?? (status !== 'wishlist' ? todayISO() : ''),
    job_deadline: app?.job_deadline ?? '',
    expected_response_date: app?.expected_response_date ?? '',
    required_skills: app?.required_skills ?? [],
    job_description: app?.job_description ?? '',
    notes: app?.notes ?? '',
    recruiter_name: '',
    recruiter_email: '',
    recruiter_phone: '',
    hiring_manager_name: '',
  };
}

/** Global add/edit dialog driven by useApplicationFormStore. */
export function ApplicationFormDialog() {
  const { open, editing, defaultStatus, close } = useApplicationFormStore();
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-3xl p-0 sm:p-0" onInteractOutside={(e) => e.preventDefault()}>
        {open && <ApplicationForm key={editing?.id ?? 'new'} application={editing} defaultStatus={defaultStatus} onDone={close} />}
      </DialogContent>
    </Dialog>
  );
}

interface ApplicationFormProps {
  application: Application | null;
  defaultStatus?: ApplicationStatus;
  onDone: () => void;
}

export function ApplicationForm({ application, defaultStatus = 'wishlist', onDone }: ApplicationFormProps) {
  const isEdit = Boolean(application);
  const createMutation = useCreateApplication();
  const updateMutation = useUpdateApplication();
  const qc = useQueryClient();
  const [files, setFiles] = useState<Record<'resume' | 'cover_letter' | 'other', File[]>>({ resume: [], cover_letter: [], other: [] });
  const [uploading, setUploading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues, unknown, ApplicationFormOutput>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: defaults(application, defaultStatus),
    mode: 'onTouched',
  });

  const status = watch('status');
  useEffect(() => {
    if (status && status !== 'wishlist' && !getValues('applied_date')) setValue('applied_date', todayISO(), { shouldValidate: true });
  }, [status, getValues, setValue]);

  const uploadAll = async (applicationId: string) => {
    const queue: { file: File; type: DocumentType }[] = [
      ...files.resume.map((file) => ({ file, type: 'resume' as const })),
      ...files.cover_letter.map((file) => ({ file, type: 'cover_letter' as const })),
      ...files.other.map((file) => ({ file, type: 'other' as const })),
    ];
    if (!queue.length) return;
    setUploading(true);
    let failed = 0;
    for (const { file, type } of queue) {
      try {
        await documentsService.upload(applicationId, file, type);
      } catch (err) {
        failed++;
        toast.error(`${file.name}: ${errorMessage(err)}`);
      }
    }
    setUploading(false);
    qc.invalidateQueries({ queryKey: QUERY_KEYS.documents(applicationId) });
    qc.invalidateQueries({ queryKey: ['activity'] });
    if (queue.length - failed > 0) toast.success(`${queue.length - failed} document(s) uploaded`);
  };

  const onSubmit = async (values: ApplicationFormOutput) => {
    const { recruiter_name, recruiter_email, recruiter_phone, hiring_manager_name, ...input } = values;
    try {
      if (application) {
        const updated = await updateMutation.mutateAsync({ id: application.id, patch: input });
        await uploadAll(updated.id);
      } else {
        const created = await createMutation.mutateAsync({
          input,
          quick: { recruiter_name, recruiter_email, recruiter_phone, hiring_manager_name },
        });
        await uploadAll(created.id);
      }
      onDone();
    } catch {
      // toasts are shown by the mutation hooks
    }
  };

  const busy = isSubmitting || uploading;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-h-[calc(100dvh-2rem)] flex-col">
      <DialogHeader className="border-b p-5 sm:px-6">
        <DialogTitle>{isEdit ? 'Edit application' : 'Add new application'}</DialogTitle>
        <DialogDescription>
          {isEdit ? `Update the details for ${application?.company_name}.` : 'Track a new opportunity. Only company and position are required.'}
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-8 overflow-y-auto p-5 sm:px-6">
        <Section title="Basic info">
          <FormField id="company_name" label="Company name" error={errors.company_name?.message} required>
            <Input placeholder="Acme Inc." autoFocus {...register('company_name')} />
          </FormField>
          <FormField id="position" label="Position title" error={errors.position?.message} required>
            <Input placeholder="Senior Frontend Engineer" {...register('position')} />
          </FormField>
          <FormField id="job_url" label="Job URL" error={errors.job_url?.message}>
            <Input type="url" inputMode="url" placeholder="https://…" {...register('job_url')} />
          </FormField>
          <FormField id="company_website" label="Company website" error={errors.company_website?.message}>
            <Input type="url" inputMode="url" placeholder="https://…" {...register('company_website')} />
          </FormField>
          <FormField id="company_logo_url" label="Company logo URL" error={errors.company_logo_url?.message}>
            <Input type="url" inputMode="url" placeholder="https://…/logo.png" {...register('company_logo_url')} />
          </FormField>
          <FormField id="location" label="Location" error={errors.location?.message}>
            <Input placeholder="Berlin, Germany" {...register('location')} />
          </FormField>
          <SelectField control={control} name="location_type" label="Location type" error={errors.location_type?.message} optional
            options={LOCATION_TYPES.map((v) => ({ value: v, label: LOCATION_TYPE_LABELS[v] }))} />
          <SelectField control={control} name="job_type" label="Job type" error={errors.job_type?.message} optional
            options={JOB_TYPES.map((v) => ({ value: v, label: JOB_TYPE_LABELS[v] }))} />
        </Section>

        <Section title="Salary">
          <FormField id="salary_min" label="Salary min" error={errors.salary_min?.message}>
            <Input type="number" min={0} inputMode="numeric" placeholder="80000" {...register('salary_min')} />
          </FormField>
          <FormField id="salary_max" label="Salary max" error={errors.salary_max?.message}>
            <Input type="number" min={0} inputMode="numeric" placeholder="120000" {...register('salary_max')} />
          </FormField>
          <SelectField control={control} name="salary_currency" label="Currency" error={errors.salary_currency?.message}
            options={CURRENCIES.map((v) => ({ value: v, label: v }))} />
          <SelectField control={control} name="salary_period" label="Salary period" error={errors.salary_period?.message}
            options={SALARY_PERIODS.map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} />
        </Section>

        <Section title="Status & dates">
          <SelectField control={control} name="status" label="Status" error={errors.status?.message} required
            options={APPLICATION_STATUSES.map((v) => ({ value: v, label: STATUS_META[v].label, color: STATUS_META[v].color }))} />
          <SelectField control={control} name="priority" label="Priority" error={errors.priority?.message}
            options={PRIORITIES.map((v) => ({ value: v, label: PRIORITY_META[v].label, color: PRIORITY_META[v].color }))} />
          <FormField id="applied_date" label="Applied date" error={errors.applied_date?.message} required={status !== 'wishlist'}
            hint={status === 'wishlist' ? 'Optional while in wishlist' : undefined}>
            <Input type="date" max={todayISO()} {...register('applied_date')} />
          </FormField>
          <FormField id="job_deadline" label="Job deadline" error={errors.job_deadline?.message}>
            <Input type="date" {...register('job_deadline')} />
          </FormField>
          <FormField id="expected_response_date" label="Expected response date" error={errors.expected_response_date?.message}>
            <Input type="date" {...register('expected_response_date')} />
          </FormField>
        </Section>

        {!isEdit && (
          <Section title="Contacts" description="Optional — saved to the application's contacts.">
            <FormField id="recruiter_name" label="Recruiter name" error={errors.recruiter_name?.message}>
              <Input autoComplete="off" {...register('recruiter_name')} />
            </FormField>
            <FormField id="recruiter_email" label="Recruiter email" error={errors.recruiter_email?.message}>
              <Input type="email" autoComplete="off" {...register('recruiter_email')} />
            </FormField>
            <FormField id="recruiter_phone" label="Recruiter phone" error={errors.recruiter_phone?.message}>
              <Input type="tel" autoComplete="off" {...register('recruiter_phone')} />
            </FormField>
            <FormField id="hiring_manager_name" label="Hiring manager name" error={errors.hiring_manager_name?.message}>
              <Input autoComplete="off" {...register('hiring_manager_name')} />
            </FormField>
          </Section>
        )}

        <Section title="Details" columns={1}>
          <Controller
            control={control}
            name="required_skills"
            render={({ field }) => (
              <FormField id="required_skills" label="Required skills" error={errors.required_skills?.message} hint="Press Enter or comma to add">
                <TagsInput value={(field.value as string[] | undefined) ?? []} onChange={field.onChange} placeholder="React, TypeScript…" />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="job_description"
            render={({ field }) => (
              <FormField id="job_description" label="Job description" error={errors.job_description?.message}>
                <RichTextEditor value={field.value as string} onChange={field.onChange} placeholder="Paste the job description…" />
              </FormField>
            )}
          />
          <Controller
            control={control}
            name="notes"
            render={({ field }) => (
              <FormField id="notes" label="Notes" error={errors.notes?.message}>
                <RichTextEditor value={field.value as string} onChange={field.onChange} placeholder="Anything worth remembering…" minHeight={100} />
              </FormField>
            )}
          />
        </Section>

        <Section title="Documents" columns={3}>
          <FilePicker id="resume_upload" label="Resume" files={files.resume} disabled={busy}
            onChange={(f) => setFiles((s) => ({ ...s, resume: f }))} onError={(m) => toast.error(m)} />
          <FilePicker id="cover_upload" label="Cover letter" files={files.cover_letter} disabled={busy}
            onChange={(f) => setFiles((s) => ({ ...s, cover_letter: f }))} onError={(m) => toast.error(m)} />
          <FilePicker id="other_upload" label="Other documents" multiple files={files.other} disabled={busy}
            onChange={(f) => setFiles((s) => ({ ...s, other: f }))} onError={(m) => toast.error(m)} />
        </Section>
      </div>

      <DialogFooter className="border-t p-4 sm:px-6">
        <Button type="button" variant="outline" onClick={onDone} disabled={busy}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          {uploading ? 'Uploading files…' : isEdit ? 'Save changes' : 'Add application'}
        </Button>
      </DialogFooter>
    </form>
  );
}

function Section({ title, description, columns = 2, children }: { title: string; description?: string; columns?: 1 | 2 | 3; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <div>
        <legend className="text-sm font-semibold">{title}</legend>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className={columns === 1 ? 'space-y-4' : columns === 3 ? 'grid gap-4 md:grid-cols-3' : 'grid gap-4 sm:grid-cols-2'}>{children}</div>
    </fieldset>
  );
}

interface SelectFieldProps {
  control: Control<ApplicationFormValues, unknown, ApplicationFormOutput>;
  name: FieldPath<ApplicationFormValues>;
  label: string;
  options: { value: string; label: string; color?: string }[];
  error?: string;
  required?: boolean;
  optional?: boolean;
}

function SelectField({ control, name, label, options, error, required, optional }: SelectFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormField id={name} label={label} error={error} required={required} noClone>
          <Select value={(field.value as string) || (optional ? NONE : undefined)} onValueChange={(v) => field.onChange(v === NONE ? '' : v)}>
            <SelectTrigger id={name} onBlur={field.onBlur} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined}>
              <SelectValue placeholder="Select…" />
            </SelectTrigger>
            <SelectContent>
              {optional && <SelectItem value={NONE}>Not specified</SelectItem>}
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  <span className="flex items-center gap-2">
                    {o.color && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: o.color }} aria-hidden />}
                    {o.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      )}
    />
  );
}
