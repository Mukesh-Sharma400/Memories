import express from "express";
import { googleSignin, signin, signup } from "../controllers/user.js";
import { loginLimit, signupLimit } from "../middleware/limits.js";

const router = express.Router();

router.use(express.json());
router.post("/signup", signupLimit, signup);
router.post("/signin", loginLimit, signin);
router.post("/google", loginLimit, googleSignin);

export default router;
