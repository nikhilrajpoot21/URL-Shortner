import 'dotenv/config';
import app from "./app.js";
import { connectDB } from './db.js';
import { connectRedis } from './config/redis.js';

const PORT = process.env.PORT || 3000;

async function startServer() {

  try{

    await connectRedis(); // Ensure Redis is ready before accepting the request
    await connectDB(); // Ensure DB is ready befor accepting the traffic.

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      
    });

  }catch(error){

    console.error('Failed to start server:',error);
    process.exit(1);

  }

}

startServer();