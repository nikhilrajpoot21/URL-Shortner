import pool from "../db.js";
import bcrypt from "bcryptjs";
import { Request,Response } from "express";

export const signUp = async (req:Request, res:Response)=>{
    const {email,password_hash} = req.body;

    if(!email || !password_hash){
       return res.status(400).json({message : 'Incomplete Credentials!'});
    }

    const salt_Rounds = 12;
    const hashedPassword = await bcrypt.hash(password_hash,salt_Rounds);
    
    const user = await pool.query(`SELECT * FROM users WHERE email = $1`,[email]);

    if(user.rows[0]){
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

export const signIn = async(req:Request, res:Response)=>{
    const {email,password_hash} = req.body;

    if(!email || !password_hash){
       return res.status(400).json({message : 'Incomplete Credentials!'});
    }
};


