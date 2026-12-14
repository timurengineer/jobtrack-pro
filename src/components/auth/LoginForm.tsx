import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/ui/form-field';
import { loginSchema, type LoginInput } from '@/lib/validators';
import { authService } from '@/services/auth.service';
import { errorMessage } from '@/lib/errors';
import { ROUTES } from '@/lib/constants';
import { PasswordInput } from './PasswordInput';

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const from = (location.state as { from?: string } | null)?.from ?? ROUTES.dashboard;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    setUnverifiedEmail(null);
    try {
      await authService.signIn(values);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = errorMessage(err);
      setFormError(msg);
      if (/verify your email/i.test(msg)) setUnverifiedEmail(values.email);
    }
  };

  const resend = async () => {
    if (!unverifiedEmail) return;
    try {
      await authService.resendVerification(unverifiedEmail);
      toast.success('Verification email sent');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError && (
        <div role="alert" className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <div>
            {formError}
            {unverifiedEmail && (
              <button type="button" onClick={resend} className="ml-1 font-medium underline">
                Resend email
              </button>
            )}
          </div>
        </div>
      )}
      <FormField id="email" label="Email" error={errors.email?.message} required>
        <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
      </FormField>
      <div className="space-y-1.5">
        <FormField id="password" label="Password" error={errors.password?.message} required>
          <PasswordInput autoComplete="current-password" placeholder="••••••••" {...register('password')} />
        </FormField>
        <div className="text-right">
          <Link to={ROUTES.forgotPassword} className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
            Forgot password?
          </Link>
        </div>
      </div>
      <Button type="submit" className="h-10 w-full" loading={isSubmitting}>
        Continue with email
      </Button>
    </form>
  );
}
