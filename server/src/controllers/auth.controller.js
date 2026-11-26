import { signToken } from '../middleware/auth.js';
import * as userService from '../services/user.service.js';

export async function signup(req, res) {
  const { name, email, address, password } = req.body;
  // Public sign-up always creates a normal user — roles can't be self-assigned.
  const user = await userService.createUser({ name, email, address, password, role: 'USER' });
  res.status(201).json({ success: true, data: { token: signToken(user), user } });
}

export async function login(req, res) {
  const user = await userService.verifyCredentials(req.body.email, req.body.password);
  res.json({ success: true, data: { token: signToken(user), user } });
}

export async function me(req, res) {
  res.json({ success: true, data: req.user });
}

export async function changePassword(req, res) {
  await userService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
  res.json({ success: true, message: 'Password updated successfully' });
}
