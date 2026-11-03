import { body } from "express-validator";

const userRegisterValidator = () => {
  return [
    body("email")
      .trim()
      .isEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email, add a valid email"),
    body("username")
      .trim()
      .isEmpty()
      .withMessage("Username is required")
      .isLength({ min: 6 })
      .withMessage("Username cannot be longer than 6 characters"),
    body("password")
      .trim()
      .isEmpty()
      .withMessage("Password is required"),
    body("fullname")
      .optional()
      .trim()
  ]
}

const userLoginValidator = () => {
  return [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Email is Invalid"),
    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required")
  ]
}

const userCurrentPasswordChangeValidator = () => {
  return [
    body("oldPassword")
      .notEmpty()
      .withMessage("Old password must not be empty"),
    body("newPassword")
      .notEmpty()
      .withMessage("New password must not be empty"),
  ]
}

const userForgotPasswordValidator = () => {
  return [
    body("email")
      .notEmpty()
      .withMessage("Email is requied")
      .notEmpty()
      .withMessage("Invalid email")
  ]
}

const userResetForgotPasswordValidator = () => {
  return [
    body("newPassword").notEmpty().withMessage("New password is required")
  ]
}

export {
  userRegisterValidator,
  userLoginValidator,
  userCurrentPasswordChangeValidator,
  userForgotPasswordValidator,
  userResetForgotPasswordValidator
}