import { validationResult } from "express-validator";
import APIErrors from "../utils/API-Errors.js";

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }
  const extractedErrors = []
  errors.array().map((err) => extractedErrors.push({ [err.path]: err.msg }));
  console.log(extractedErrors);  
  throw new APIErrors(422, "Invalid data please verify.", extractedErrors)
}