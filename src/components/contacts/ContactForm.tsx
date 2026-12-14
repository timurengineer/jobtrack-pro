import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/ui/form-field';
import { contactSchema, type ContactFormValues, type ContactInput } from '@/lib/validators';
import type { Contact } from '@/types';

interface ContactFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact?: Contact | null;
  onSubmit: (values: ContactInput) => Promise<unknown>;
}

export function ContactForm({ open, onOpenChange, contact, onSubmit }: ContactFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open && <ContactFormBody contact={contact ?? null} onSubmit={onSubmit} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function ContactFormBody({ contact, onSubmit, onDone }: { contact: Contact | null; onSubmit: ContactFormProps['onSubmit']; onDone: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactFormValues, unknown, ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: contact?.name ?? '',
      role: contact?.role ?? '',
      email: contact?.email ?? '',
      phone: contact?.phone ?? '',
      notes: contact?.notes ?? '',
    },
  });

  const submit = async (values: ContactInput) => {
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
        <DialogTitle>{contact ? 'Edit contact' : 'Add contact'}</DialogTitle>
        <DialogDescription>Recruiters, hiring managers, interviewers or referrals.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="c-name" label="Name" error={errors.name?.message} required>
          <Input autoFocus {...register('name')} />
        </FormField>
        <FormField id="c-role" label="Role" error={errors.role?.message}>
          <Input placeholder="Recruiter" {...register('role')} />
        </FormField>
        <FormField id="c-email" label="Email" error={errors.email?.message}>
          <Input type="email" {...register('email')} />
        </FormField>
        <FormField id="c-phone" label="Phone" error={errors.phone?.message}>
          <Input type="tel" {...register('phone')} />
        </FormField>
      </div>
      <FormField id="c-notes" label="Notes" error={errors.notes?.message}>
        <Textarea rows={3} {...register('notes')} />
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{contact ? 'Save' : 'Add contact'}</Button>
      </DialogFooter>
    </form>
  );
}
