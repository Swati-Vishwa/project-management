import { Router } from "express";
import { loginUser, logoutUser, registerUser } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validator.middleware.js";
import { loginUserValidator, registerUserValidator } from "../validators/index.js";
import { varifyJWT } from "../middlewares/auth.middleware.js"

const router = Router();

router.route("/register").post(registerUserValidator(),  validate, registerUser);
router.route("/login").post(loginUserValidator(), validate, loginUser);
router.route("/logout").post(varifyJWT, logoutUser);

export default router;
