import APIResponse from "../utils/API-Response.js";
import asyncHandler from "../utils/async-handler.js";

const healthChecker = asyncHandler(async (req, res) => {
  res
    .status(200)
    .json(new APIResponse(200, { message: "Server running successfully" }));
});

// const healthChecker = (req, res) => {
//   try {
//     res.status(200)
//        .json(new APIResponse(200, {message: "Running server"}))
//   } catch (error) {
//     console.log(error, "In healthCheck controller file")
//   }
// }

export default healthChecker;
