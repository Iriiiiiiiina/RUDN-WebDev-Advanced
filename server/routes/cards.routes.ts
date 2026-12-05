import { Router } from "express";
import * as cardsController from "../controllers/cards.controller.ts";

import { validateNewCard } from "../middleware/validateNewCard.ts";

import { validateCardDone } from "../middleware/validateCardDone.ts";

import { validateCardFilter } from "../middleware/validateCardFilter.ts";

export const cardsRouter = Router();
cardsRouter.get("/", validateCardFilter, cardsController.getAll);
cardsRouter.post("/", validateNewCard, cardsController.create);
cardsRouter.delete("/:id", cardsController.remove);

cardsRouter.patch("/:id", validateCardDone, cardsController.setDone);
