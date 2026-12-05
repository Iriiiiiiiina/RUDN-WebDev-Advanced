import { cardsRouter } from "./routes/cards.routes.ts";
import express from "express";
import cookieParser from "cookie-parser";
import type { ErrorRequestHandler } from "express";

import { authRouter } from "./routes/auth.routes.ts";

export const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/cards", cardsRouter);
app.use("/auth", authRouter);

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

if (import.meta.main) {
  app.listen(3001, () => {
    console.log("Сервер запущен: http://localhost:3001");
  });
}
