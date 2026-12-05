import { Pool } from "pg";

if (!process.env.DATABASE_URL) throw new Error("Укажите DATABASE_URL в server/.env");

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
