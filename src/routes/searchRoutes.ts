import { Router } from "express";
import { searchHandler } from "../controllers/searchController";
import { checkToken } from "../middlewares/checkToken";
import { quotaMiddleware } from "../middlewares/quotaMiddleware";

const router = Router();

router.post("/search", checkToken, quotaMiddleware, searchHandler);

export default router;
