import * as cardsService from "./services/cards.service.ts";
import express from "express";
import type { ErrorRequestHandler } from "express";

const app = express();
app.use(express.json());

app.get("/cards", async (_req, res) => {
  res.json(await cardsService.getAll());
});

app.post("/cards", async (req, res) => {
  const title: unknown = req.body?.title;
  if (typeof title !== "string" || !title.trim()) {
    res.status(400).json({ error: "title обязателен и не может быть пустым" });
    return;
  }
  res.status(201).json(await cardsService.create(title.trim()));
});

app.delete("/cards/:id", async (req, res) => {
  if (!(await cardsService.remove(req.params.id))) {
    res.status(404).json({ error: "Карточка не найдена" });
    return;
  }
  res.status(204).end();
});

app.use((_req, res) => {
  res.status(404).json({ error: "Адрес не найден" });
});

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ error: "Некорректный JSON" });
    return;
  }
  console.error("Ошибка обработки запроса");
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
};
app.use(handleError);

app.listen(3001, () => {
  console.log("Сервер запущен: http://localhost:3001");
});
