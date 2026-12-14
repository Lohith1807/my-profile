import { Router } from 'express';
import { portfolioController } from '../controllers/portfolioController.js';
import { requireAuth, authorize } from '../middleware/auth.js';
import { uploadPdf } from '../middleware/upload.js';

const router = Router();

// Static routes before parameterized :id routes
router.get('/portfolio/landing', portfolioController.getLanding);
router.get('/portfolio', portfolioController.getPortfolio);
router.put('/personal-details', requireAuth, authorize('admin'), portfolioController.updatePersonalDetails);
router.post('/upload/resume', requireAuth, authorize('admin'), uploadPdf.single('resume'), portfolioController.uploadResume);
router.get('/resume', portfolioController.getResume);
router.post('/contact', portfolioController.submitContact);

function mountCrud(pathName, collectionName) {
  const handlers = portfolioController.createCollectionHandlers(collectionName);
  router.post(`/${pathName}`, requireAuth, authorize('admin'), handlers.create);
  router.put(`/${pathName}/:id`, requireAuth, authorize('admin'), handlers.update);
  router.delete(`/${pathName}/:id`, requireAuth, authorize('admin'), handlers.remove);
}

mountCrud('certificates', 'certificates');
mountCrud('projects', 'projects');
mountCrud('experience', 'experience');

export default router;
