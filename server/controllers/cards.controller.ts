import type { Request, Response } from "express";
import { currentUser } from "../middleware/requireAuth.ts";
import * as cardsService from "../services/cards.service.ts";

export async function getAll(_req: Request, res: Response) {
  res.json(await cardsService.getAll(res.locals.hideDone));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await cardsService.create(req.body.title, currentUser(req).id));
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const id = parseId(req, res);
  if (id === null) return;
  const result = await cardsService.remove(id, currentUser(req));
  if (result === "not-found") {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }
  if (result === "forbidden") {
    res.status(403).json({ error: "Нельзя удалить чужую карточку" });
    return;
  }
  res.status(204).end();
}

export async function setDone(req: Request<{ id: string }>, res: Response) {
  const id = parseId(req, res);
  if (id === null) return;
  const card = await cardsService.setDone(id, req.body.isDone);
  if (!card) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }
  res.json(card);
}

function parseId(req: Request<{ id: string }>, res: Response): number | null {
  const raw = req.params.id;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    res.status(400).json({ error: "Некорректный id карточки" });
    return null;
  }
  return id;
}
