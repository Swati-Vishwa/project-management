import { body } from "express-validator";
import { AvailableUserRoles } from "../utils/constants.js";

const userRegisterValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email, add a valid email"),
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLength({ min: 3 })
      .withMessage("Username cannot be less than 6 characters"),
    body("password")
      .trim()
      .notEmpty()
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

const createProjectValidator = () => {
  return [
    body("name")
      .notEmpty()
      .withMessage("Name is required"),
    body("description").optional()
  ]
}

const addMemberToProjectValidator = () => {
  return [
    body("email")
     .trim()
     .notEmpty()
     .withMessage("Email is required")
     .isEmail()
     .withMessage("Invalid email"),
    body("role")
     .notEmpty()
     .withMessage("Role is required")
     .isIn(AvailableUserRoles)
     .withMessage("Invalid role")
  ]
}

export {
  userRegisterValidator,
  userLoginValidator,
  userCurrentPasswordChangeValidator,
  userForgotPasswordValidator,
  userResetForgotPasswordValidator,
  createProjectValidator,
  addMemberToProjectValidator
}