import { getOwnerDashboard } from '../services/dashboard.service.js';

export async function dashboard(req, res) {
  res.json({ success: true, data: await getOwnerDashboard(req.user.id, req.query) });
}
