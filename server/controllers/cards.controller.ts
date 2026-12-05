import type { Request, Response } from "express";
import * as cardsService from "../services/cards.service.ts";

export async function getAll(_req: Request, res: Response) {
  res.json(await cardsService.getAll());
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await cardsService.create(req.body.title));
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  if (!(await cardsService.remove(req.params.id))) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }
  res.status(204).end();
}

export async function setDone(req: Request<{ id: string }>, res: Response) {
  const card = await cardsService.setDone(req.params.id, req.body.isDone);
  if (!card) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }
  res.json(card);
}
