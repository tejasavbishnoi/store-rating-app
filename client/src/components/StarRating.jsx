import { useState } from 'react';
import Icon from './Icon';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/**
 * Read-only: <StarRating value={3.6} />  (supports fractional fill)
 * Interactive: <StarRating value={rating} onChange={setRating} size={32} />
 */
export default function StarRating({ value = 0, onChange, size = 16, showLabel = false }) {
  const [hover, setHover] = useState(0);
  const interactive = typeof onChange === 'function';
  const display = hover || value || 0;

  if (!interactive) {
    return (
      <span className="stars" role="img" aria-label={`${Number(value || 0).toFixed(1)} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = Math.max(0, Math.min(1, display - (star - 1)));
          return (
            <span key={star} className="star-slot" style={{ width: size, height: size }}>
              <Icon name="star" size={size} className="star star--empty" filled />
              <span className="star-fill" style={{ width: `${fill * 100}%` }}>
                <Icon name="star" size={size} className="star star--full" filled />
              </span>
            </span>
          );
        })}
      </span>
    );
  }

  return (
    <div className="stars-input">
      <div className="stars" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            className={`star-btn ${star <= display ? 'is-on' : ''}`}
            onMouseEnter={() => setHover(star)}
            onClick={() => onChange(star)}
          >
            <Icon name="star" size={size} filled />
          </button>
        ))}
      </div>
      {showLabel && <span className="stars-label">{LABELS[display] || 'Tap a star to rate'}</span>}
    </div>
  );
}
