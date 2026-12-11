import * as service from '../services/roomService.js';

const validStatuses = ['AVAILABLE', 'OCCUPIED', 'MAINTENANCE'];

export async function list(req, res, next) {
  try { res.json({ success: true, data: await service.getRooms() }); } catch (e) { next(e); }
}
export async function getOne(req, res, next) {
  try {
    const room = await service.getRoomById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Комната не найдена' });
    res.json({ success: true, data: room });
  } catch (e) { next(e); }
}
export async function create(req, res, next) {
  try {
    const { number, capacity, status } = req.body;
    if (typeof number !== 'string' || !number.trim() || !Number.isInteger(capacity) || capacity < 1 || (status && !validStatuses.includes(status))) {
      return res.status(400).json({ success: false, message: 'Нужны number (строка), capacity (целое число от 1) и допустимый status' });
    }
    const room = await service.createRoom({ number: number.trim(), capacity, ...(status ? { status } : {}) });
    res.status(201).json({ success: true, data: room });
  } catch (e) { next(e); }
}
export async function update(req, res, next) {
  try {
    const data = {};
    if (req.body.number !== undefined) {
      if (typeof req.body.number !== 'string' || !req.body.number.trim()) return res.status(400).json({ success: false, message: 'number должен быть непустой строкой' });
      data.number = req.body.number.trim();
    }
    if (req.body.capacity !== undefined) {
      if (!Number.isInteger(req.body.capacity) || req.body.capacity < 1) return res.status(400).json({ success: false, message: 'capacity должен быть целым числом от 1' });
      data.capacity = req.body.capacity;
    }
    if (req.body.status !== undefined) {
      if (!validStatuses.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Недопустимый status' });
      data.status = req.body.status;
    }
    if (!Object.keys(data).length) return res.status(400).json({ success: false, message: 'Нет полей для изменения' });
    const room = await service.updateRoom(req.params.id, data);
    res.json({ success: true, data: room });
  } catch (e) { next(e); }
}
export async function remove(req, res, next) {
  try { await service.deleteRoom(req.params.id); res.json({ success: true, message: 'Комната удалена' }); } catch (e) { next(e); }
}
