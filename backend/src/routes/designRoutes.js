import { Router } from 'express';
import { previewSuggestion } from '../controllers/designController.js';
const router = Router(); router.post('/preview-suggestion', previewSuggestion); export default router;
