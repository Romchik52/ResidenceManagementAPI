import * as service from '../services/applicationService.js';

const validStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

export async function list(req, res, next) {
  try { res.json({ success: true, data: await service.getApplications(req.user) }); } catch (e) { next(e); }
}
export async function getOne(req, res, next) {
  try {
    const item = await service.getApplicationById(req.params.id, req.user);
    if (!item) return res.status(404).json({ success: false, message: 'Заявка не найдена' });
    res.json({ success: true, data: item });
  } catch (e) { next(e); }
}
export async function create(req, res, next) {
  try {
    const { desiredStartDate, desiredEndDate, comment } = req.body;
    if (!desiredStartDate || !desiredEndDate || Number.isNaN(Date.parse(desiredStartDate)) || Number.isNaN(Date.parse(desiredEndDate))) {
      return res.status(400).json({ success: false, message: 'Укажите корректные desiredStartDate и desiredEndDate' });
    }
    if (new Date(desiredEndDate) <= new Date(desiredStartDate)) return res.status(400).json({ success: false, message: 'Дата окончания должна быть позже даты начала' });
    if (comment !== undefined && typeof comment !== 'string') return res.status(400).json({ success: false, message: 'comment должен быть строкой' });
    const item = await service.createApplication(req.user.id, {
      desiredStartDate: new Date(desiredStartDate),
      desiredEndDate: new Date(desiredEndDate),
      ...(comment !== undefined ? { comment } : {})
    });
    res.status(201).json({ success: true, data: item });
  } catch (e) { next(e); }
}
export async function update(req, res, next) {
  try {
    const data = {};
    if (req.user.role === 'ADMIN' && req.body.status !== undefined) {
      if (!validStatuses.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Недопустимый status' });
      data.status = req.body.status;
    }
    if (req.body.desiredStartDate !== undefined) {
      if (Number.isNaN(Date.parse(req.body.desiredStartDate))) return res.status(400).json({ success: false, message: 'Некорректная дата начала' });
      data.desiredStartDate = new Date(req.body.desiredStartDate);
    }
    if (req.body.desiredEndDate !== undefined) {
      if (Number.isNaN(Date.parse(req.body.desiredEndDate))) return res.status(400).json({ success: false, message: 'Некорректная дата окончания' });
      data.desiredEndDate = new Date(req.body.desiredEndDate);
    }
    if (req.body.comment !== undefined) {
      if (typeof req.body.comment !== 'string') return res.status(400).json({ success: false, message: 'comment должен быть строкой' });
      data.comment = req.body.comment;
    }
    if (req.user.role !== 'ADMIN' && req.body.status !== undefined) return res.status(403).json({ success: false, message: 'Изменять статус может только администратор' });
    if (!Object.keys(data).length) return res.status(400).json({ success: false, message: 'Нет полей для изменения' });
    const item = await service.updateApplication(req.params.id, req.user, data);
    if (!item) return res.status(404).json({ success: false, message: 'Заявка не найдена' });
    res.json({ success: true, data: item });
  } catch (e) { next(e); }
}
export async function remove(req, res, next) {
  try {
    const item = await service.deleteApplication(req.params.id, req.user);
    if (!item) return res.status(404).json({ success: false, message: 'Заявка не найдена' });
    res.json({ success: true, message: 'Заявка удалена' });
  } catch (e) { next(e); }
}
