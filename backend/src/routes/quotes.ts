import { Router } from 'express';
import * as assetController from '../controllers/assetController.js';

const router = Router();

router.post('/refresh', assetController.refreshQuotes);

export default router;
