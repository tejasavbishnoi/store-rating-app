import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import { FormField, PasswordField } from '../../components/FormField';
import { useAuth, HOME_BY_ROLE } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import { getErrorMessage } from '../../api/client';
import { required, validateEmail } from '../../utils/validators';

// Matches server/src/db/seed.js — handy for reviewers trying the app.
const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@storerate.com', password: 'Admin@123' },
  { label: 'Store Owner', email: 'owner@storerate.com', password: 'Owner@123' },
  { label: 'User', email: 'user@storerate.com', password: 'User@1234' },
];

const rules = { email: validateEmail, password: required('Password') };

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const { values, setValues, errors, handleChange, handleBlur, validateAll } = useForm({ email: '', password: '' }, rules);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateAll()) return;
    setSubmitting(true);
    try {
      const user = await login(values.email.trim(), values.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const from = location.state?.from;
      navigate(from && from.startsWith(HOME_BY_ROLE[user.role]) ? from : HOME_BY_ROLE[user.role], { replace: true });
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to rate stores, track your shop or manage the platform.">
      <form className="form" onSubmit={handleSubmit} noValidate>
        {formError && <div className="alert alert--error">{formError}</div>}
        <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} />
        <PasswordField name="password" autoComplete="current-password" value={values.password} onChange={handleChange} onBlur={handleBlur} error={errors.password} />
        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="auth__switch">
        New here? <Link to="/signup">Create an account</Link>
      </p>

      <div className="demo">
        <p className="demo__title">Trying it out? Log in as a demo account</p>
        <div className="demo__list">
          {DEMO_ACCOUNTS.map((acc) => (
            <button key={acc.email} type="button" className="chip" onClick={() => setValues({ email: acc.email, password: acc.password })}>
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}
