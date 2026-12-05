import type { Request, Response } from "express";
import * as cardsService from "../services/cards.service.ts";

export async function getAll(_req: Request, res: Response) {
  res.json(await cardsService.getAll());
}

export async function create(req: Request, res: Response) {
  const title: unknown = req.body?.title;
  if (typeof title !== "string" || !title.trim()) {
    res.status(400).json({ error: "title обязателен и не может быть пустым" });
    return;
  }
  res.status(201).json(await cardsService.create(title.trim()));
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  if (!(await cardsService.remove(req.params.id))) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }
  res.status(204).end();
}
