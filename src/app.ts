import express from 'express';
import authRoutes from './routes/authRoutes.js';
import authMiddleware from './middleware/authMiddleware.js';
import linkRoutes from './routes/linkRoutes.js';
import redirectRouter from './routes/redirectRoute.js'

const app = express();

// Global Middleware
app.use(express.json());

// Routes
app.use('/api/v1/auth',authRoutes); // Auth Routes.
app.use('/api/v1/links',authMiddleware,linkRoutes) // Link Routes
app.use("/", redirectRouter); // Redirect Route

export default app;