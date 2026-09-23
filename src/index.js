import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/dbConnect.js";

dotenv.config({
  path: "./.env",
});

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.log("Connection to mongoDB failed", err);
    process.exit(1);
  });
