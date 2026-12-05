import { readFile } from "node:fs/promises";
import { pool } from "./pool.ts";

// Запускать только для учебной базы: все таблицы пересоздаются.
try {
  await pool.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
  await pool.query(await readFile(new URL("./seed.sql", import.meta.url), "utf8"));
  console.log("Учебная база восстановлена");
} finally {
  await pool.end();
}
