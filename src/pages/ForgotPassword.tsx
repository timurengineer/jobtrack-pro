import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AuthForm } from '@/components/auth/AuthForm';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { ROUTES } from '@/lib/constants';

export default function ForgotPassword() {
  return (
    <AuthForm
      title="Reset your password"
      description="Enter your email and we'll send you a reset link."
      showOAuth={false}
      footer={
        <Link to={ROUTES.login} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to login
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthForm>
  );
}
