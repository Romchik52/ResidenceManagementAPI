import { Router } from 'express';
import * as controller from '../controllers/roomController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();
router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.post('/', requireAuth, requireRole('ADMIN'), controller.create);
router.patch('/:id', requireAuth, requireRole('ADMIN'), controller.update);
router.delete('/:id', requireAuth, requireRole('ADMIN'), controller.remove);
export default router;
