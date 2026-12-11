import * as service from '../services/residenceService.js';

export async function list(req, res, next) {
  try { res.json({ success: true, data: await service.getResidences(req.user) }); } catch (e) { next(e); }
}
export async function getOne(req, res, next) {
  try {
    const item = await service.getResidenceById(req.params.id, req.user);
    if (!item) return res.status(404).json({ success: false, message: 'Заселение не найдено' });
    res.json({ success: true, data: item });
  } catch (e) { next(e); }
}
export async function create(req, res, next) {
  try {
    const { userId, roomId, applicationId, checkInDate, checkOutDate } = req.body;
    if (typeof userId !== 'string' || typeof roomId !== 'string' || typeof applicationId !== 'string') {
      return res.status(400).json({ success: false, message: 'Нужны userId, roomId и applicationId (строки)' });
    }
    if (checkInDate && Number.isNaN(Date.parse(checkInDate))) return res.status(400).json({ success: false, message: 'Некорректная checkInDate' });
    if (checkOutDate && Number.isNaN(Date.parse(checkOutDate))) return res.status(400).json({ success: false, message: 'Некорректная checkOutDate' });
    const item = await service.createResidence({ userId, roomId, applicationId, checkInDate, checkOutDate });
    res.status(201).json({ success: true, data: item });
  } catch (e) {
    if (e.status) return res.status(e.status).json({ success: false, message: e.message });
    next(e);
  }
}
export async function update(req, res, next) {
  try {
    const { status, checkOutDate } = req.body;
    if (status !== undefined && !['ACTIVE', 'COMPLETED'].includes(status)) return res.status(400).json({ success: false, message: 'Допустимые статусы: ACTIVE, COMPLETED' });
    if (checkOutDate !== undefined && checkOutDate !== null && Number.isNaN(Date.parse(checkOutDate))) return res.status(400).json({ success: false, message: 'Некорректная checkOutDate' });
    if (status === undefined && checkOutDate === undefined) return res.status(400).json({ success: false, message: 'Нет полей для изменения' });
    const item = await service.updateResidence(req.params.id, { status, checkOutDate });
    res.json({ success: true, data: item });
  } catch (e) { next(e); }
}
export async function remove(req, res, next) {
  try { await service.deleteResidence(req.params.id); res.json({ success: true, message: 'Запись о заселении удалена' }); } catch (e) { next(e); }
}
