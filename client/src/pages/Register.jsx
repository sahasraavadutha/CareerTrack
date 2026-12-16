import { Link } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FIELDS = [
  { name: 'name', label: 'Name', autoComplete: 'name', maxLength: 60 },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password (at least 8 characters)', type: 'password', autoComplete: 'new-password', minLength: 8 },
];

export default function Register() {
  const { register } = useAuth();
  return (
    <AuthForm
      title="Create your account"
      fields={FIELDS}
      submitLabel="Sign up"
      onSubmit={register}
      footer={<>Already registered? <Link className="text-indigo-600" to="/login">Log in</Link></>}
    />
  );
}
