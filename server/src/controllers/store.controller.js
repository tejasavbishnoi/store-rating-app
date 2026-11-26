import * as storeService from '../services/store.service.js';
import { upsertRating } from '../services/rating.service.js';

export async function listStores(req, res) {
  res.json({ success: true, ...(await storeService.listStoresForUser(req.user.id, req.query)) });
}

export async function rateStore(req, res) {
  const result = await upsertRating(req.user.id, req.params.id, Number(req.body.rating));
  res.status(result.created ? 201 : 200).json({
    success: true,
    data: result,
    message: result.created ? 'Rating submitted' : 'Rating updated',
  });
}
