import { Link } from 'react-router-dom';
import { AuthForm } from '@/components/auth/AuthForm';
import { LoginForm } from '@/components/auth/LoginForm';
import { ROUTES } from '@/lib/constants';

export default function Login() {
  return (
    <AuthForm
      title="Welcome back"
      description="Log in to continue tracking your applications."
      footer={
        <>
          Don't have an account?{' '}
          <Link to={ROUTES.register} className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthForm>
  );
}
