import { Router } from "express";
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addMemberToTheProject,
  getProjectMemebers,
  updateMemberRole,
  deleteMember
} from "../controllers/project.controller.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  createProjectValidator,
  addMemberToProjectValidator
} from "../validators/index.js";
import { verifyJWT, verifyProjectPermissions } from "../middlewares/auth.middleware.js";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";

const router = Router()

router.use(verifyJWT)

router
  .route("/")
  .get(getProjects)
  .post(createProjectValidator(), validate, createProject)
router
  .route("/:projectId")
  .get(verifyProjectPermissions(AvailableUserRoles), getProjectById)
  .put(verifyProjectPermissions([UserRolesEnum.ADMIN]), createProjectValidator(), validate, updateProject)
  .delete(verifyProjectPermissions([UserRolesEnum.ADMIN]), deleteProject)
router
  .route("/:projectId/member")
  .get(getProjectMemebers)
  .post(verifyProjectPermissions([UserRolesEnum.ADMIN]),
  addMemberToProjectValidator(), validate, addMemberToTheProject)
router
  .route("/:projectId/member/:userId")
  .put(verifyProjectPermissions([UserRolesEnum.ADMIN]), updateMemberRole)
  .delete(verifyProjectPermissions([UserRolesEnum.ADMIN]), deleteMember)

export default router