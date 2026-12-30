import { Request, Response } from 'express';
import pool from '../db.js';
import { generateShortCode } from '../services/base62Generate.js';

const MAX_URL_LENGTH = 2048; // matches the CHECK constraint on links.long_url
const CODE_LENGTH = 7;       // matches the CHECK constraint on links.code
const MAX_RETRIES = 5;

function isValidUrl(value: string): boolean {
    try {
        const parsed = new URL(value);
        // Parsing only proves the text is well formed, so also check the scheme.
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

export const createLinks = async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
        return res.status(401).json({ message: 'User Not Authorized!' });
    }

    const { longUrl } = req.body;

    if (typeof longUrl !== 'string' || longUrl.trim() === '') {
        return res.status(400).json({ message: 'Enter your URL!' });
    }

    const url = longUrl.trim();

    if (url.length > MAX_URL_LENGTH) {
        return res.status(400).json({ message: 'URL is too long!' });
    }

    if (!isValidUrl(url)) {
        return res.status(400).json({ message: 'Only valid http and https URLs are allowed!' });
    }

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        const shortCode = generateShortCode(CODE_LENGTH);

        try {
            const result = await pool.query(
                `INSERT INTO links (code, long_url, user_id) VALUES ($1, $2, $3) RETURNING code`,
                [shortCode, url, userId]
            );
            const { code } = result.rows[0];
            const shortUrl = `${process.env.BASE_URL}/${code}`;

            return res.status(201).set('Location', shortUrl).json({
                message: 'Successfully created!',
                shortUrl,
            });
        } catch (error: any) {
            // Retry only when the short code collided, not for any other unique violation.
            if (error.code === '23505' && error.constraint === 'links_code_key') {
                continue;
            }
            throw error;
        }
    }

    // Reached only when every attempt collided.
    throw new Error('Failed to generate a unique short code after multiple attempts');
};