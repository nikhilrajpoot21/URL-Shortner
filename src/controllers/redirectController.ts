import "dotenv/config";
import pool from "../db.js";
import { Request, Response } from "express";
import redisClient from "../config/redis.js";

const CODE_REGEX = /^[a-zA-Z0-9]{7}$/;
const CACHE_TTL_SECONDS = 3600; // 1 hour

export const redirectHandler = async (
  req: Request<{ code: string }>,
  res: Response
) => {
  try {
    const { code } = req.params;

    // 1. Validate format before hitting Redis or Postgres
    if (!CODE_REGEX.test(code)) {
      return res.status(400).json({ message: "Invalid URL format!" });
    }

    const cacheKey = `url:${code}`;

    // 2. Check Redis cache
    const cachedUrl = await redisClient.get(cacheKey);
    if (cachedUrl) {
      console.log("Cache Hit!");
      return res.redirect(cachedUrl);
    }

    // 3. Cache miss -> Query PostgreSQL
    console.log("Cache Miss!");
    const result = await pool.query<{ long_url: string }>(
      `SELECT long_url FROM links WHERE code = $1`,
      [code]
    );

    const row = result.rows[0];

    if (!row) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    // 4. Save to Redis for future requests
    await redisClient.set(cacheKey, row.long_url, {
      EX: CACHE_TTL_SECONDS,
    });

    return res.redirect(row.long_url);
  } catch (error) {
    console.error("Redirect error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
  