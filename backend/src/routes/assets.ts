import { Router } from 'express';
import * as assetController from '../controllers/assetController.js';

const router = Router();

router.get('/', assetController.getAssets);
router.get('/summary', assetController.getSummary);
router.get('/:id', assetController.getAsset);
router.post('/', assetController.createAsset);
router.put('/:id', assetController.updateAsset);
router.delete('/:id', assetController.deleteAsset);

export default router;
