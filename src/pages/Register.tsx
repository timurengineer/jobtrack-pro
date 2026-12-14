import { Link } from 'react-router-dom';
import { AuthForm } from '@/components/auth/AuthForm';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { ROUTES } from '@/lib/constants';

export default function Register() {
  return (
    <AuthForm
      title="Create your workspace"
      description="Start organizing your job search in minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.login} className="font-medium text-foreground underline underline-offset-2 hover:text-primary">
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthForm>
  );
}
