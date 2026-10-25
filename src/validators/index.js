import { body } from "express-validator";

export const registerUserValidator = () => {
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