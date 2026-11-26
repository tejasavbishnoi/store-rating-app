import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import StarRating from '../../components/StarRating';
import { storeApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';

export default function RateStoreModal({ store, onClose, onRated }) {
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const isEdit = Boolean(store?.my_rating);

  useEffect(() => {
    setRating(store?.my_rating || 0);
  }, [store]);

  const submit = async () => {
    if (!rating) return toast.error('Pick a rating from 1 to 5');
    setSubmitting(true);
    try {
      const res = await storeApi.rate(store.id, rating);
      toast.success(res.message);
      onRated(store.id, res.data);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(store)}
      onClose={onClose}
      size="sm"
      title={isEdit ? 'Update your rating' : 'Rate this store'}
      subtitle={store?.name}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" onClick={submit} disabled={submitting || !rating || rating === store?.my_rating}>
            {submitting ? 'Saving…' : isEdit ? 'Update rating' : 'Submit rating'}
          </button>
        </>
      }
    >
      <div className="rate-picker">
        <StarRating value={rating} onChange={setRating} size={36} showLabel />
        {isEdit && <p className="muted small">Your current rating: {store.my_rating} / 5</p>}
      </div>
    </Modal>
  );
}
