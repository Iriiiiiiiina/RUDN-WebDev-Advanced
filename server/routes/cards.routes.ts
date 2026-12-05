import { Router } from "express";
import * as cardsController from "../controllers/cards.controller.ts";

export const cardsRouter = Router();
cardsRouter.get("/", cardsController.getAll);
cardsRouter.post("/", cardsController.create);
cardsRouter.delete("/:id", cardsController.remove);
