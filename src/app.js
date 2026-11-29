import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
app.use(cookieParser())

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(express.static("public"));

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

//importing router
import healthCheckerRoute from "./routes/healthCheck.routes.js";
import authRouter from "./routes/auth.route.js";
import projectRouter from "./routes/project.route.js";

app.use("/api/v1/healthcheck", healthCheckerRoute);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/projects", projectRouter);
  
app.get("/", (req, res) => {
  res.send(`Hello Karma`);
});

export default app;
