import { Router } from 'express';
import * as controller from '../controllers/residenceController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();
router.use(requireAuth);
router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.post('/', requireRole('ADMIN'), controller.create);
router.patch('/:id', requireRole('ADMIN'), controller.update);
router.delete('/:id', requireRole('ADMIN'), controller.remove);
export default router;
