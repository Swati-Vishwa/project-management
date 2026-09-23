import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB successfully!");
  } catch (error) {
    console.error("Couldn't connect to the database", error);
    process.exit(1);
  }
};

export default connectDB;
