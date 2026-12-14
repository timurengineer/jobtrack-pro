import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validators';
import { authService } from '@/services/auth.service';
import { errorMessage } from '@/lib/errors';

export function ForgotPasswordForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async ({ email }: ForgotPasswordInput) => {
    setFormError(null);
    try {
      await authService.sendPasswordReset(email);
      setSent(email);
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  if (sent) {
    return (
      <div className="space-y-3 rounded-xl border bg-card p-5 text-center" role="status">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
          <MailCheck className="h-6 w-6" aria-hidden />
        </div>
        <p className="font-semibold">Reset link sent</p>
        <p className="text-sm text-muted-foreground">
          If an account exists for <strong className="text-foreground">{sent}</strong>, you'll receive an email with a link to reset your password.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {formError}
        </div>
      )}
      <FormField id="email" label="Email" error={errors.email?.message} required>
        <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
      </FormField>
      <Button type="submit" className="w-full" loading={isSubmitting}>
        Send reset link
      </Button>
    </form>
  );
}
