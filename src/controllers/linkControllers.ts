import 'dotenv/config';
import pool from "../db.js";
import { Request, Response } from 'express';
import { generateShortCode } from '../services/base62Generate.js';

export const createLinks = async(req:Request, res:Response)=>{
    // Goal: Server accept the Long URl in form of longUrl, now Server Generate the an Unique Base62 code(A-Za-z0-9) for the corresponding longUrl and save it in Database with the longUrl.
    
    const {longUrl} = req.body;

    if(!req.user?.userId){
        return res.status(401).json({message:"User Not Authorized!"});
    }

    if(!longUrl){
        return res.status(400).json({
            message : "Enter your URL!",
        });
    }

    const maxRetries = 5;

    for(let attempt = 0; attempt < maxRetries; attempt++){
        const shortCode = generateShortCode(7);

        try{
            // Attempt to insert into PostgreSQL (e.g., via pg, Prisma, or Drizzle)
            const result = await pool.query(`INSERT INTO links (code,long_url,user_id) VALUES ($1, $2, $3) RETURNING code`, [shortCode,longUrl,req.user?.userId]);
            const { code } = result.rows[0];
            const shortUrl = `${process.env.BASE_URL}/${code}`;
            return res.status(201).json({
                message: "Sucessfully Created!",
                shortUrl,
                
            })
        }catch(error:any){
            if(error.code === '23505' && attempt < maxRetries - 1){
                continue; // Collision detected, generate a new code and retry
            }
            throw error;
        }
    }

    throw new Error("Failed to generate a unique short code after multiple attempts");

}

