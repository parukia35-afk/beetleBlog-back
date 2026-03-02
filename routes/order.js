import { Router } from "express";
import * as auth from "../middlewares/auth.js";
import * as order from "../controllers/order.js";

const router = Router();

router.post("/", auth.token, order.createOrder);
router.get("/", auth.token, auth.admin, order.getAllOrders);
router.get("/:id", auth.token, order.getMyOrders);
router.patch("/:id", auth.token, auth.admin, order.updateStatus);

export default router;
