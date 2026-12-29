import express from 'express';
import authRoutes from './routes/authRoutes.js';
import authMiddleware from './middleware/authMiddleware.js';
import linkRoutes from './routes/linkRoutes.js';

const app = express();

// Global Middleware
app.use(express.json());

// Routes
app.use('/api/v1/auth',authRoutes); // Auth Routes.
app.use('/api/v1/links',authMiddleware,linkRoutes)

export default app;