import { registerUser, loginUser } from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || name.trim().length < 2 ||
        typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Укажите имя (от 2 символов), корректный email и пароль (от 8 символов)' });
    }
    const user = await registerUser({ name: name.trim(), email: email.toLowerCase().trim(), password });
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: 'Email и password обязательны' });
    }
    const result = await loginUser({ email: email.toLowerCase().trim(), password });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    next(error);
  }
}
