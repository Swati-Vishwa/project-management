import APIResponse from "../utils/API-Response.js";
import APIErrors from "../utils/API-Errors.js";
import asyncHandler from "../utils/async-handler.js";
import { User } from "../models/user.model.js";
import { Project } from "../models/project.model.js";
import { ProjectMember } from "../models/projectmember.model.js";
import { sendEmail, emailVerificationMailContent, forgotPasswordMailContent } from "../utils/mail.js";
import mongoose, { mongo } from "mongoose";
import { UserRolesEnum } from "../utils/constants.js";


const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const project = await Project.create({
    name,
    description,
    createdBy: new mongoose.Types.ObjectId(req.user._id)
  })

  if (!project) {
    throw new APIErrors(500, "Oops! couldn't create project")
  }

  const projectMember = await ProjectMember.create({
    user: new mongoose.Types.ObjectId(req.user._id),
    project: new mongoose.Types.ObjectId(project._id),
    role: UserRolesEnum.ADMIN
  })

  if (!projectMember) {
    throw new APIErrors(500, "Oops! couldn't find project member")
  }

  return res
    .status(201)
    .json(new APIResponse(201, project, "Project created successfully"))
});

const updateProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const { projectId } = req.params;

  const project = await Project.findByIdAndUpdate(
    projectId,
    {
      name,
      description
    },
    {
      returnDocument: "after"
    }
  )
  if (!project) {
    throw new APIErrors(404, "Project not found.")
  }

  return res
    .status(200)
    .json(new APIResponse(200, project, "Project updated successfully"))
});

const deleteProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const project = await Project.findByIdAndDelete(projectId)
  if (!project) {
    throw new APIErrors(500, "Project not found.")
  }
  return res
    .status(200)
    .json(new APIResponse(200, {}, "Project deleted successfully"))
});

const getProjects = asyncHandler(async (req, res) => {
  const projects = await ProjectMember.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(req.user._id),
      }
    },
    {
      $lookup: {
        from: "projects",
        localField: "projects",
        foreignField: "_id",
        as: "projects",
        pipeline: [
          {
            $lookup: {
              from: "projectmembers",
              localField: "_id",
              foreignField: "projects",
              as: "projectmembers"
            },
          },
          {
            $addFields: {
              memebers: { $size: "projectmembers" }
            }
          }
        ]
      }
    },
    {
      $unwind: "$project"
    },
    {
      $project: {
        project: {
          _id: 1,
          name: 1,
          description: 1,
          members: 1,
          createdAt: 1,
          createdBy: 1
        },
        role: 1,
        _id: 0
      }
    }
  ]);

  return res.status(200).json(new APIResponse(200, projects, "Projects fetched successfully"))
});

const getProjectById = asyncHandler(async (req, res) => {
  const { projectId } = req.params || req.body;
  const project = await Project.findById(projectId)

  if (!project) {
    throw new APIErrors(404, "Project not found")
  }

  return res.status(200).json(new APIResponse(
    200,
    project,
    "Project fetched successfully"
  ))
});

const addMemberToTheProject = asyncHandler(async (req, res) => {
  const { email, role } = req.body;
  const { projectId } = req.params;
  const user = await User.findOne({ email });

  if (!user) {
    throw new APIErrors(404, "User not found")
  }

  await projectMember.findByIdAndUpdate(
    {
      user: new mongoose.Types.ObjectId(user._id),
      project: new mongoose.Types.ObjectId(projectId)
    },
    {
      user: new mongoose.Types.ObjectId(user._id),
      project: new mongoose.Types.ObjectId(projectId),
      role: role
    },
    {
      new: true,
      apsert: true
    }
  )

  return res.status(201).json(new APIResponse(201, {}, "Project member add successfully"))
});

const getProjectMemebers = asyncHandler(async (req, res) => { });

const updateMemberRole = asyncHandler(async (req, res) => { });

const deleteMember = asyncHandler(async (req, res) => { });


export {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addMemberToTheProject,
  getProjectMemebers,
  updateMemberRole,
  deleteMember
}