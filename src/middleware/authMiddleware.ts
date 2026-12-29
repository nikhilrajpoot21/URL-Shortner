import 'dotenv/config';
import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

const jwtSecret = process.env.JWT_ACCESS_SECRET;

if (!jwtSecret) {
    throw new Error('JWT_ACCESS_SECRET is not configured');
}

interface AuthPayload extends JwtPayload {
    userId: string;
}

const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication token missing'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, jwtSecret, {
            algorithms: ['HS256'],
            issuer: 'auth-service',
            audience: 'api-gateway'
        });

        if (
            typeof decoded === 'string' ||
            typeof decoded.userId !== 'string'
        ) {
            return res.status(401).json({
                message: 'Invalid token payload'
            });
        }

        req.user = decoded as AuthPayload;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

export default authMiddleware;