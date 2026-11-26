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
const getTasks = asyncHandler(async (req, res) => { });
const createTask = asyncHandler(async (req, res) => { });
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