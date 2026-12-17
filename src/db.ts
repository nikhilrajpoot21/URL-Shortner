import { Pool } from "pg";

const pool = new Pool({
    connectionString : process.env.DATABASE_URL,
})
 // To verify the startup
export const connectDB = async () => {
    const client = await pool.connect();
    console.log("Connected to PgSQL");
    client.release();
};

export default pool;