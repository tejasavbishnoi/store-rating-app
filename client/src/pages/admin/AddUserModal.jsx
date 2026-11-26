import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import { FormField, PasswordField } from '../../components/FormField';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { useForm } from '../../hooks/useForm';
import { LIMITS, required, validateAddress, validateEmail, validateName, validatePassword } from '../../utils/validators';

const INITIAL = { name: '', email: '', address: '', password: '', role: 'USER' };
const rules = {
  name: (v) => validateName(v),
  email: validateEmail,
  address: validateAddress,
  password: validatePassword,
  role: required('Role'),
};

export default function AddUserModal({ open, onClose, onCreated }) {
  const [submitting, setSubmitting] = useState(false);
  const { values, errors, setErrors, handleChange, handleBlur, validateAll, reset } = useForm(INITIAL, rules);

  const close = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;
    setSubmitting(true);
    try {
      const res = await adminApi.createUser(values);
      toast.success(`${res.data.name} added`);
      onCreated?.(res.data);
      close();
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...getFieldErrors(err) }));
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name] });

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add user"
      subtitle="Create an admin, normal user or store owner account."
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="submit" form="add-user-form" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create user'}
          </button>
        </>
      }
    >
      <form id="add-user-form" className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Full name" counter={{ min: LIMITS.nameMin, max: LIMITS.nameMax }} {...field('name')} />
        <FormField label="Email" type="email" {...field('email')} />
        <FormField label="Address" as="textarea" rows={2} counter={{ max: LIMITS.addressMax }} {...field('address')} />
        <PasswordField label="Password" autoComplete="new-password" showRules {...field('password')} />
        <FormField label="Role" as="select" {...field('role')}>
          <option value="USER">Normal User</option>
          <option value="OWNER">Store Owner</option>
          <option value="ADMIN">Admin</option>
        </FormField>
      </form>
    </Modal>
  );
}
