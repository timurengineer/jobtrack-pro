import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AuthForm } from '@/components/auth/AuthForm';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/validators';
import { authService } from '@/services/auth.service';
import { errorMessage } from '@/lib/errors';
import { ROUTES } from '@/lib/constants';
import { useAuthStore } from '@/store/authStore';
import { FullScreenLoader } from '@/components/common/PageSkeleton';

export default function ResetPassword() {
  const navigate = useNavigate();
  const session = useAuthStore((s) => s.session);
  const initialized = useAuthStore((s) => s.initialized);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirm_password: '' },
  });

  if (!initialized) return <FullScreenLoader />;

  const onSubmit = async ({ password }: ResetPasswordInput) => {
    try {
      await authService.updatePassword(password);
      toast.success('Password updated');
      navigate(ROUTES.dashboard, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <AuthForm title="Choose a new password" showOAuth={false}>
      {!session ? (
        <div role="alert" className="space-y-3 rounded-lg border bg-card p-4 text-sm">
          <p>This reset link is invalid or has expired.</p>
          <Link to={ROUTES.forgotPassword} className="font-medium text-primary hover:underline">
            Request a new link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField id="password" label="New password" error={errors.password?.message} required hint="At least 8 characters with a letter and a number">
            <PasswordInput autoComplete="new-password" {...register('password')} />
          </FormField>
          <FormField id="confirm_password" label="Confirm new password" error={errors.confirm_password?.message} required>
            <PasswordInput autoComplete="new-password" {...register('confirm_password')} />
          </FormField>
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Update password
          </Button>
        </form>
      )}
    </AuthForm>
  );
}
