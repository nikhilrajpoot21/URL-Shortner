import express from 'express';
import authRoutes from './routes/authRoutes.js';

const app = express();

// Global Middleware
app.use(express.json());

// Routes
app.use('/auth', authRoutes); // Auth Routes.

export default app;