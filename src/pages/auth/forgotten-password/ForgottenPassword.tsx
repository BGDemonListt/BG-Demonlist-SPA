import { useSearchParams } from 'react-router';
import ForgotPasswordRequestForm from './components/ForgotPasswordRequestForm';
import ResetPasswordForm from './components/ResetPasswordForm';

export function ForgottenPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  if (token) {
    return <ResetPasswordForm token={token} />;
  }

  return <ForgotPasswordRequestForm />;
}

export default ForgottenPassword;
