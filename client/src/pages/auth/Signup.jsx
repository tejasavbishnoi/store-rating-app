import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import { FormField, PasswordField } from '../../components/FormField';
import { useAuth } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { LIMITS, validateAddress, validateEmail, validateName, validatePassword } from '../../utils/validators';

const rules = {
  name: (v) => validateName(v),
  email: validateEmail,
  address: validateAddress,
  password: validatePassword,
  confirmPassword: (v, all) => (!v ? 'Please confirm your password' : v !== all.password ? 'Passwords do not match' : null),
};

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const { values, errors, setErrors, handleChange, handleBlur, validateAll } = useForm(
    { name: '', email: '', address: '', password: '', confirmPassword: '' },
    rules,
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateAll()) return;
    setSubmitting(true);
    try {
      const { confirmPassword: _skip, ...payload } = values;
      await signup(payload);
      toast.success('Account created — welcome to StoreRate!');
      navigate('/stores', { replace: true });
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...getFieldErrors(err) }));
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name] });

  return (
    <AuthLayout title="Create your account" subtitle="It takes a minute. You can start rating stores right after.">
      <form className="form" onSubmit={handleSubmit} noValidate>
        {formError && <div className="alert alert--error">{formError}</div>}
        <FormField label="Full name" autoComplete="name" counter={{ min: LIMITS.nameMin, max: LIMITS.nameMax }} {...field('name')} />
        <FormField label="Email" type="email" autoComplete="email" {...field('email')} />
        <FormField label="Address" as="textarea" rows={3} autoComplete="street-address" counter={{ max: LIMITS.addressMax }} {...field('address')} />
        <PasswordField label="Password" autoComplete="new-password" showRules {...field('password')} />
        <PasswordField label="Confirm password" autoComplete="new-password" {...field('confirmPassword')} />
        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="auth__switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}
