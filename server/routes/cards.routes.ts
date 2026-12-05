import { Router } from "express";
import * as cardsController from "../controllers/cards.controller.ts";

import { validateNewCard } from "../middleware/validateNewCard.ts";

import { validateCardDone } from "../middleware/validateCardDone.ts";

import { validateCardFilter } from "../middleware/validateCardFilter.ts";

import { requireAuth } from "../middleware/requireAuth.ts";

export const cardsRouter = Router();
cardsRouter.get("/", validateCardFilter, cardsController.getAll);
cardsRouter.post("/", requireAuth, validateNewCard, cardsController.create);
cardsRouter.delete("/:id", requireAuth, cardsController.remove);

cardsRouter.patch("/:id", requireAuth, validateCardDone, cardsController.setDone);
