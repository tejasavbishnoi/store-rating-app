import Awning from './Awning';
import Icon from './Icon';
import StarRating from './StarRating';
import { formatRating, ratingWord } from '../utils/format';

export default function StoreCard({ store, onRate }) {
  const rated = store.rating !== null && store.rating !== undefined;

  return (
    <article className="store-card">
      <Awning id={store.id} name={store.name} />
      <div className="store-card__body">
        <h3 className="store-card__name">{store.name}</h3>
        <p className="store-card__addr" title={store.address}>
          <Icon name="mapPin" size={14} />
          <span>{store.address}</span>
        </p>

        <div className="store-card__score">
          <span className="store-card__num">{rated ? formatRating(store.rating) : '–'}</span>
          <div>
            <StarRating value={store.rating || 0} size={15} />
            <p className="store-card__meta">
              {rated ? `${ratingWord(store.rating)}, from ${store.rating_count} rating${store.rating_count === 1 ? '' : 's'}` : 'No ratings yet'}
            </p>
          </div>
        </div>

        <div className={`store-card__mine ${store.my_rating ? 'is-rated' : ''}`}>
          {store.my_rating ? (
            <>
              <span>You rated</span>
              <StarRating value={store.my_rating} size={13} />
            </>
          ) : (
            <span>You haven't rated this store</span>
          )}
        </div>

        <button type="button" className={`btn btn--block ${store.my_rating ? 'btn--secondary' : 'btn--primary'}`} onClick={() => onRate(store)}>
          {store.my_rating ? 'Edit your rating' : 'Rate this store'}
        </button>
      </div>
    </article>
  );
}
