import { betterAuth } from "better-auth";
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

// Initialize SQLite database
const dbPath = path.join(process.cwd(), "auth.db");
const db = new Database(dbPath);

// Define Better Auth configuration
export const auth = betterAuth({
  database: db,
  emailAndPassword: {
    enabled: true,
  },
});
