import express from 'express';
import {redirectHandler} from '../controllers/redirectController.js'

const router = express.Router();

router.get('/:code',redirectHandler);

export default router;