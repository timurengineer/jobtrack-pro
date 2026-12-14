import { Link } from 'react-router-dom';
import { AuthForm } from '@/components/auth/AuthForm';
import { LoginForm } from '@/components/auth/LoginForm';
import { ROUTES } from '@/lib/constants';

export default function Login() {
  return (
    <AuthForm
      title="Log in to JobTrack"
      description="Your job search, organized in one calm place."
      footer={
        <>
          Don't have an account?{' '}
          <Link to={ROUTES.register} className="font-medium text-foreground underline underline-offset-2 hover:text-primary">
            Sign up
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthForm>
  );
}
