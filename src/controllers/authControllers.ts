import 'dotenv/config';
import pool from "../db.js";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import { Request,Response } from "express";

const jwtSecret = process.env.JWT_ACCESS_SECRET;
if (!jwtSecret) {
  throw new Error('JWT_ACCESS_SECRET is not configured');
}
const BCRYPT_COSTs = 12;


export const signUp = async (req:Request, res:Response)=>{
    const {email,password} = req.body;

    if(!email || !password){
       return res.status(400).json({message : 'Incomplete Credentials!'});
    }
    
    const hashedPassword = await bcrypt.hash(password,BCRYPT_COSTs);
    
    const isUser = await pool.query(`SELECT * FROM users WHERE email = $1`,[email]);

    if(isUser.rows[0]){
        return res.status(409).json({
            message:"Already an Member!"
        })
    }else{
    const result = await pool.query(`INSERT INTO users (email,password_hash) VALUES ($1, $2) RETURNING email`, [email,hashedPassword]);

    return res.status(201).json({
        message: "Sucessfully Became an member!",
        inserted_query: result.rows[0],
    });
};
};

const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_COSTs);
export const signIn = async(req:Request, res:Response)=>{
    const {email,password} = req.body;

    if(!email || !password){
       return res.status(400).json({message : 'Incomplete Credentials!'});
    }
    
    const result = await pool.query(`SELECT id,email, password_hash FROM users WHERE email = $1`, [email]);

    const user = result.rows[0];

    const hashToCheck = user ? user.password_hash : DUMMY_HASH;
    const isValid = await bcrypt.compare(password,hashToCheck)

    if(!user || !isValid){
        return res.status(401).json({
            message: "Invalid Email or Password",
        });
    }
    
            const accessToken = jwt.sign(
            {userId: user.id},
            jwtSecret,
            {
            algorithm: 'HS256',
            issuer: 'auth-service',
            audience: 'api-gateway',
            expiresIn: '15m', // automatically sets exp and iat
            }
            );
            
            return res.json({
                tokenType: 'Bearer',
                expiresIn: 900,
                accessToken,
            });
};


