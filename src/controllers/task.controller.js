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

  const tasks = await Task.find({
    project: new mongoose.Types.ObjectId(projectId)
  }).populate("assignedTo", "avatar username fullname")

  return res.status(201).json(new APIResponse(201, tasks, "Task fetched successfully"))
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;
  const { projectId } = req.params;
  const project = await Project.findById(projectId);

  if (!project) {
    throw new APIErrors(404, "Project not found")
  }

  const files = req.files || [];

  files.map((file) => {
    return {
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

const getTaskById = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const task = await Task.aggregate([

    // STAGE 1: Find the one task we want.
    {
      $match: {
        _id: new mongoose.Types.ObjectId(taskId)
      }
    },
    // STAGE 2: Attach the assigned user to the task.
    {
      $lookup: {
        from: "users",            // collection to fetch from
        localField: "assignedTo", // field in the TASK that holds the user ID
        foreignField: "_id",      // field in USERS to compare against
        as: "assignedTo",         // name of the result field
        pipeline: [
          {
            $project: {
              _id: 1,
              username: 1,
              fullname: 1,
              avatar: 1
            }
          }
        ]
      }
    },
    // STAGE 3: Attach all subtasks of this task.
    {
      $lookup: {
        from: "subtasks",         // collection to fetch from
        localField: "_id",        // this TASK's _id
        foreignField: "task",     // matches SubTask.task
        as: "subtasks",           // name of the result array
        pipeline: [
          // STAGE 3a (nested): for EACH subtask, look up its creator.
          // Subtask.createdBy holds a user ID, so join "users" again.
          {
            $lookup: {
              from: "users",          // collection to fetch from
              localField: "createdBy",// field in the SUBTASK holding the user ID
              foreignField: "_id",    // field in USERS to compare against
              as: "createdBy",        // name of the result field
              pipeline: [
                {
                  $project: {
                    _id: 1,
                    username: 1,
                    fullname: 1,
                    avatar: 1
                  }
                }
              ]
            }
          },
          {
            $addFields: {
              createdBy: {
                $arrayElemAt: ["$createdBy", 0]
              }
            }
          }
        ]
      }
    },
    {
      $addFields: {
        assignedTo:{
          $arrayElemAt: ["$assignedTo", 0]
        }
      }
    }

  ]);
  if (!task || task.length === 0) {
    throw new APIErrors(404, "Task not found");
  }

  return res
    .status(200)
    .json(new APIResponse(200, task[0], "Task fetched successfully"));
});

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