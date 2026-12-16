import { Router } from 'express';
import * as controller from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/auth.js';

// Express 5 forwards rejected promises to the error handler, so no try/catch wrappers.
const router = Router();
router.use(requireAuth);

router.route('/').get(controller.listApplications).post(controller.createApplication);
router.get('/stats', controller.getStats); // must be declared before /:id
router
  .route('/:id')
  .get(controller.getApplication)
  .put(controller.updateApplication)
  .delete(controller.deleteApplication);

export default router;
