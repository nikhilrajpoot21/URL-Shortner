import 'dotenv/config';
import app from "./app.js";
import { connectDB } from './db.js';

const PORT = process.env.PORT || 3000;

async function startServer() {
  await connectDB(); // Ensure DB is ready befor accepting the traffic.

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

}

startServer();