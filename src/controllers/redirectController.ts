import "dotenv/config";
import pool from "../db.js";
import { Request, Response } from "express";

const CODE_REGEX = /^[a-zA-Z0-9]{7}$/;

export const redirectHandler = async (
  req: Request<{ code: string }>,
  res: Response
) => {
  try {
    const { code } = req.params;

    if (!CODE_REGEX.test(code)) {
      return res.status(400).json({ message: "Invalid URL format!" });
    }

    const result = await pool.query<{ long_url: string }>(
      `SELECT long_url FROM links WHERE code = $1`,
      [code]
    );

    const row = result.rows[0];

    if (!row) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    return res.redirect(row.long_url);
  } catch (error) {
    console.error("Redirect error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
