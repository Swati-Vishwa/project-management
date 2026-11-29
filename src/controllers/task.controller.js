import mongoose from "mongoose";
import { Project } from "../models/project.model.js";
import { ProjectMember } from "../models/projectmember.model.js";
import { Task } from "../models/task.model.js";
import { SubTask } from "../models/subtask.model.js";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";
import APIResponse from "../utils/API-Response.js";
import APIErrors from "../utils/API-Errors.js";
import asyncHandler from "../utils/async-handler.js";

//Task controllers
const getTasks = asyncHandler(async (req, res) => { 
  const { projectId } = req.params;
  const project = await Project.findById(projectId);

  if (!project) {
    throw new APIErrors(404, "Project not found")
  }

  await Task.find({
    project: new mongoose.Types.ObjectId(projectId)
  })
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;
  const {projectId} = req.params;
  const project = await Project.findById(projectId);

  if(!project){
    throw new APIErrors(404, "Project not found")
  }

  const files = req.files || [];

  files.map((file) => {
    return{
      //grabbing url of each of the uploaded file
      url: `${process.env.SERVER_URL}/images/${file.originalname}`, 
      mime: file.mimeType,
      size: file.size
    }
  })

  const task = await Task.create({
    title,
    description,
    project: new mongoose.Types.ObjectId(projectId),
    assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined,
    status,
    assignedBy: new mongoose.Types.ObjectId(req.user._id),
    attachments
  })

  return res.status(201).json(new APIResponse(
    201, task, "Task created successfully"
  ))
 });

const getTaskById = asyncHandler(async (req, res) => { });

const updateTask = asyncHandler(async (req, res) => { });

const deleteTask = asyncHandler(async (req, res) => { });


//SubTask controllers
const createSubTask = asyncHandler(async (req, res) => { });

const updateSubTask = asyncHandler(async (req, res) => { });

const deleteSubTask = asyncHandler(async (req, res) => { });


export {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  createSubTask,
  updateSubTask,
  deleteSubTask
}