import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import { FormField } from '../../components/FormField';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { useForm } from '../../hooks/useForm';
import { LIMITS, validateAddress, validateEmail, validateName } from '../../utils/validators';

const INITIAL = { name: '', email: '', address: '', ownerId: '' };
const rules = {
  name: (v) => validateName(v, 'Store name'),
  email: validateEmail,
  address: validateAddress,
};

export default function AddStoreModal({ open, onClose, onCreated }) {
  const [submitting, setSubmitting] = useState(false);
  const [owners, setOwners] = useState([]);
  const { values, errors, setErrors, handleChange, handleBlur, validateAll, reset } = useForm(INITIAL, rules);

  // Only owners without a store can be assigned (one store per owner).
  useEffect(() => {
    if (!open) return;
    adminApi
      .availableOwners()
      .then((res) => setOwners(res.data))
      .catch(() => setOwners([]));
  }, [open]);

  const close = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;
    setSubmitting(true);
    try {
      const payload = { ...values, ownerId: values.ownerId ? Number(values.ownerId) : null };
      const res = await adminApi.createStore(payload);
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
      title="Add store"
      subtitle="Register a new store on the platform."
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="submit" form="add-store-form" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create store'}
          </button>
        </>
      }
    >
      <form id="add-store-form" className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Store name" counter={{ min: LIMITS.nameMin, max: LIMITS.nameMax }} {...field('name')} />
        <FormField label="Store email" type="email" {...field('email')} />
        <FormField label="Address" as="textarea" rows={2} counter={{ max: LIMITS.addressMax }} {...field('address')} />
        <FormField
          label="Store owner (optional)"
          as="select"
          hint={owners.length ? 'Only owners without a store are listed.' : 'No free store owners — add a user with the Store Owner role first.'}
          {...field('ownerId')}
        >
          <option value="">— No owner yet —</option>
          {owners.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name} ({o.email})
            </option>
          ))}
        </FormField>
      </form>
    </Modal>
  );
}
