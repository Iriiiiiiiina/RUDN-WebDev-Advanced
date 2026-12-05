import * as cardsController from "./controllers/cards.controller.ts";
import express from "express";
import type { ErrorRequestHandler } from "express";

const app = express();
app.use(express.json());

app.get("/cards", cardsController.getAll);
app.post("/cards", cardsController.create);
app.delete("/cards/:id", cardsController.remove);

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
