import {User} from "../models/user.model.js";
import APIErrors from "../utils/API-Errors.js";
import asyncHandler from "../utils/async-handler.js";
import jwt from "jsonwebtoken";

export const varifyJWT = asyncHandler(async(req, res, next) => {
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
  if(!token){
    throw new APIErrors(401, "Unauthorized request")
  }
  try {
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken -emailVarificationToken -emailVarificationTokenExpire"
    );
    if(!user){
      throw new APIErrors(404, "Invalid access token")
    };
    req.user = user;
    next();
  } catch (error) {
    throw new APIErrors(404, "Invalid access token", error)
  }
})