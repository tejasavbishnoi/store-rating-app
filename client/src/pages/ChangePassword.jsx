import { useState } from 'react';
import toast from 'react-hot-toast';
import { PasswordField } from '../components/FormField';
import { authApi } from '../api/endpoints';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { useForm } from '../hooks/useForm';
import { required, validatePassword } from '../utils/validators';

const rules = {
  currentPassword: required('Current password'),
  newPassword: (v, all) => validatePassword(v) || (v === all.currentPassword ? 'New password must be different' : null),
  confirmPassword: (v, all) => (!v ? 'Please confirm the new password' : v !== all.newPassword ? 'Passwords do not match' : null),
};

export default function ChangePassword() {
  const [submitting, setSubmitting] = useState(false);
  const { values, errors, setErrors, handleChange, handleBlur, validateAll, reset } = useForm(
    { currentPassword: '', newPassword: '', confirmPassword: '' },
    rules,
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;
    setSubmitting(true);
    try {
      await authApi.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.success('Password updated');
      reset();
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...getFieldErrors(err) }));
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name] });

  return (
    <div className="page page--narrow">
      <header className="page__header">
        <div>
          <h1>Change password</h1>
          <p className="page__sub">Use 8–16 characters with at least one uppercase letter and one special character.</p>
        </div>
      </header>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <PasswordField label="Current password" autoComplete="current-password" {...field('currentPassword')} />
        <PasswordField label="New password" autoComplete="new-password" showRules {...field('newPassword')} />
        <PasswordField label="Confirm new password" autoComplete="new-password" {...field('confirmPassword')} />
        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </form>
    </div>
  );
}
