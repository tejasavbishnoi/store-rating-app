import * as userService from '../services/user.service.js';
import * as storeService from '../services/store.service.js';
import { getAdminStats } from '../services/dashboard.service.js';

export async function stats(_req, res) {
  res.json({ success: true, data: await getAdminStats() });
}

export async function listUsers(req, res) {
  res.json({ success: true, ...(await userService.listUsers(req.query)) });
}

export async function getUser(req, res) {
  res.json({ success: true, data: await userService.getUserDetails(req.params.id) });
}

export async function createUser(req, res) {
  const { name, email, address, password, role } = req.body;
  const user = await userService.createUser({ name, email, address, password, role });
  res.status(201).json({ success: true, data: user, message: 'User created' });
}

export async function listStores(req, res) {
  res.json({ success: true, ...(await storeService.listStoresForAdmin(req.query)) });
}

export async function createStore(req, res) {
  const store = await storeService.createStore(req.body);
  res.status(201).json({ success: true, data: store, message: 'Store created' });
}

export async function availableOwners(_req, res) {
  res.json({ success: true, data: await storeService.listAvailableOwners() });
}
