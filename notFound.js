export function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Маршрут не найден' });
}
