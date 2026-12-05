import { pool } from "../db/pool.ts";
import type { Card } from "../types/card.ts";

type CardRow = {
  id: number;
  title: string;
  is_done: boolean;
  is_urgent: boolean;
};

function toCard(row: CardRow): Card {
  return { id: String(row.id), title: row.title, isDone: row.is_done, isUrgent: row.is_urgent };
}

export async function getAll(hideDone = false): Promise<Card[]> {
  const query = hideDone
    ? "SELECT id, title, is_done, is_urgent FROM cards WHERE is_done = $1 ORDER BY created_at DESC, id DESC"
    : "SELECT id, title, is_done, is_urgent FROM cards ORDER BY created_at DESC, id DESC";
  const result = await pool.query<CardRow>(query, hideDone ? [false] : []);
  return result.rows.map(toCard);
}

export async function create(title: string, ownerId: number): Promise<Card> {
  const result = await pool.query<CardRow>(
    "INSERT INTO cards (title, owner_id) VALUES ($1, $2) RETURNING id, title, is_done, is_urgent",
    [title, ownerId],
  );
  return toCard(result.rows[0]);
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM cards WHERE id = $1", [id]);
  return result.rowCount === 1;
}

export async function setDone(id: number, isDone: boolean): Promise<Card | null> {
  const result = await pool.query<CardRow>(
    "UPDATE cards SET is_done = $1 WHERE id = $2 RETURNING id, title, is_done, is_urgent",
    [isDone, id],
  );
  return result.rows[0] ? toCard(result.rows[0]) : null;
}

export async function findById(id: number): Promise<(Card & { ownerId: number }) | null> {
  const result = await pool.query<CardRow & { owner_id: number }>(
    "SELECT id, title, is_done, is_urgent, owner_id FROM cards WHERE id = $1", [id],
  );
  const row = result.rows[0];
  return row ? { ...toCard(row), ownerId: row.owner_id } : null;
}
