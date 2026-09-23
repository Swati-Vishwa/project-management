import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    avatar: {
      type: {
        url: String,
        localPath: String
      },
      default: {
        url: '',
        localPath: ''
      },
      username: {
        type: String,
        required: [true, "Username is required"],
        unique: true,
        trim: true,
        index: true
      },
      email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true
      },
      password: {
        type: String,
        required: [true, "Password is required"],
        unique: true,
        trim: true
      },
      fullname: {
        type: String,
        trim: true
      },
      isEmailVarified: {
        type: Boolean,
        default: false
      },
      refreshToken: {
        type: String
      },
      forgotPasswordToken: {
        type: String
      },
      forgotPasswordTokenExpire: {
        type: Date
      },
      emailVarificationToken: {
        type: String
      },
      emailVarificationTokenExpire: {
        type: Date
      }
    }

  }, { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
