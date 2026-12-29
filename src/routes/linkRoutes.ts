import express from "express";
import {createLinks} from '../controllers/linkControllers.js';

const router = express.Router();

router.post('/',createLinks);

export default router;