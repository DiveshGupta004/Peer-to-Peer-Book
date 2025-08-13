import express from "express"
import {register, login, getProfile} from "../controllers/authController";
import {authMiddleware} from "../middlewares/authMiddleware";

const router = express.Router();

router.post("/register", register);
router.put("/login", login);
router.get("/", authMiddleware, getProfile);

export default router;
