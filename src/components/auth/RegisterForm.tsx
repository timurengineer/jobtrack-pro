import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { registerSchema, type RegisterInput } from '@/lib/validators';
import { authService } from '@/services/auth.service';
import { errorMessage } from '@/lib/errors';
import { ROUTES } from '@/lib/constants';
import { PasswordInput } from './PasswordInput';

export function RegisterForm() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: '', email: '', password: '', confirm_password: '' },
  });

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);
    try {
      const result = await authService.signUp(values);
      if (result.needsVerification) {
        setSentTo(values.email);
      } else {
        toast.success('Account created!');
        navigate(ROUTES.dashboard, { replace: true });
      }
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  if (sentTo) {
    return (
      <div className="space-y-4 rounded-xl border bg-card p-5 text-center" role="status">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
          <MailCheck className="h-6 w-6" aria-hidden />
        </div>
        <div className="space-y-1">
          <p className="font-semibold">Check your inbox</p>
          <p className="text-sm text-muted-foreground">
            We sent a verification link to <strong className="text-foreground">{sentTo}</strong>. Click it to activate your account.
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full"
          onClick={async () => {
            try {
              await authService.resendVerification(sentTo);
              toast.success('Verification email sent again');
            } catch (err) {
              toast.error(errorMessage(err));
            }
          }}
        >
          Resend email
        </Button>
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
      <FormField id="full_name" label="Full name" error={errors.full_name?.message} required>
        <Input autoComplete="name" placeholder="Jane Doe" {...register('full_name')} />
      </FormField>
      <FormField id="email" label="Email" error={errors.email?.message} required>
        <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
      </FormField>
      <FormField id="password" label="Password" error={errors.password?.message} hint="At least 8 characters with a letter and a number" required>
        <PasswordInput autoComplete="new-password" {...register('password')} />
      </FormField>
      <FormField id="confirm_password" label="Confirm password" error={errors.confirm_password?.message} required>
        <PasswordInput autoComplete="new-password" {...register('confirm_password')} />
      </FormField>
      <Button type="submit" className="w-full" loading={isSubmitting}>
        Create account
      </Button>
    </form>
  );
}
