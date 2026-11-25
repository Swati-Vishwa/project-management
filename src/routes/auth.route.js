import { Router } from "express";
import { changeCurrentPassword, forgotPasswordReq, getCurrentUser, loginUser, logoutUser, refreshAccessToken, registerUser, resendEmailVerification, resetForgottenPasswordReq, verifyEmail } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validator.middleware.js";
import { userCurrentPasswordChangeValidator, userForgotPasswordValidator, userLoginValidator, userRegisterValidator, userResetForgotPasswordValidator } from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router();

router.route("/register").post(userRegisterValidator(), validate, registerUser); //done
router.route("/login").post(userLoginValidator(), validate, loginUser); //done
router.route("/verify-email/:verificationToken").post(verifyEmail); //done
router.route("/refresh-token").post(refreshAccessToken); //done
router.route("/forgot-password").post(userForgotPasswordValidator(), validate, forgotPasswordReq); //done
router.route("/reset-password/:resetToken").post(userResetForgotPasswordValidator(), validate, resetForgottenPasswordReq); //done


//secure route
router.route("/logout").post(verifyJWT, logoutUser); //done
router.route("/current-user").post(verifyJWT, getCurrentUser); //done
router.route("/change-password").post(verifyJWT, userCurrentPasswordChangeValidator(), validate, changeCurrentPassword); //done
router.route("/resend-email-verification").post(verifyJWT, resendEmailVerification); //done

export default router;
