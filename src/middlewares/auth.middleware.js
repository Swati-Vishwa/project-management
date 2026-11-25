import {User} from "../models/user.model.js";
import { ProjectMember } from "../models/projectmember.model.js";
import APIErrors from "../utils/API-Errors.js";
import asyncHandler from "../utils/async-handler.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export const verifyJWT = asyncHandler(async(req, res, next) => {
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
  if(!token){
    throw new APIErrors(401, "Unauthorized request")
  }
  try {
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpire"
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

export const verifyProjectPermissions = (roles = []) => {
  asyncHandler(async(req, res, next) => {
    const {projectId} = req.params;

    if(!projectId){
      throw new APIErrors(404, "Project ID not found")
    }

    const project = await ProjectMember.findOne({
      project: new mongoose.Types.ObjectId(projectId),
      user: new mongoose.Types.ObjectId(req.user._id)
    })

    if (!project) {
      throw new APIErrors(404, "Project not found")
    }

    const assignedRole = project?.role
    req.user.role = assignedRole

    if(!roles.includes(assignedRole)){
      throw new APIErrors(403, "Forbidden request: You do not have to access to perform this action")
    }

    next()
  })
}