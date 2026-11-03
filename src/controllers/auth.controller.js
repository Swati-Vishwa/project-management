import APIResponse from "../utils/API-Response.js";
import APIErrors from "../utils/API-Errors.js";
import asyncHandler from "../utils/async-handler.js";
import { User } from "../models/user.model.js";
import { sendEmail, emailVerificationMailContent, forgotPasswordMailContent } from "../utils/mail.js";
import jwt from "jsonwebtoken";
import crypto from 'crypto';

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    throw new APIErrors(500, "Oops! couldn't generate access or refresh token");
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { email, username, password, role } = req.body;

  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    throw new APIErrors(
      409,
      "User with this email or username already exists",
      []
    );
  }

  const user = await User.create({
    email,
    username,
    password,
    isEmailVerified: false,
  });

  const { unHashedToken, hashedToken, expiryDate } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationTokenExpire = expiryDate;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailGenContent: emailVerificationMailContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/email-verify/${unHashedToken}`
    ),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpire"
  );

  console.log("user for console", createdUser);

  if (!createdUser) {
    throw new APIErrors(500, "Couldn't create user");
  }

  return res.status(200).json(
    new APIResponse(
      200,
      { user: createdUser },
      "User created successfully and verification email has been sent."
    )
  );
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  console.log(email, username);

  if (!email) {
    throw new APIErrors(400, "Email is required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new APIErrors(400, "User doesn't exist");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new APIErrors(400, "Password is incorrect");
  }

  const { accessToken, refreshToken } =
    await generateAccessAndRefreshToken(user._id);

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpire"
  );

  if (!loggedInUser) {
    throw new APIErrors(500, "Something went wrong, couldn't get user");
  }

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new APIResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "User logged in successfully"
      )
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: "",
      },
    },
    {
      returnDocument: "after",
      runValidators: false,
    }
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new APIResponse(200, {}, "User logged out successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(
    new APIResponse(200, req.user, "User fetched successfully")
  );
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { verificationToken } = req.params;

  if (!verificationToken) {
    throw new APIErrors(400, "Email verification token is missing");
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationTokenExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new APIErrors(400, "Invalid or expired token");
  }

  user.emailVerificationToken = undefined;
  user.emailVerificationTokenExpire = undefined;
  user.isEmailVerified = true;

  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new APIResponse(
      200,
      { isEmailVerified: true },
      "Email verified successfully"
    )
  );
});

const resendEmailVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user?._id)
  if (!user) {
    throw new APIErrors(404, "User not found")
  }
  if (user.isEmailVerified) {
    throw new APIErrors(409, "Email is already verified")
  }

  const { unHashedToken, hashedToken, expiryDate } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationTokenExpire = expiryDate;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailGenContent: emailVerificationMailContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/email-verify/${unHashedToken}`
    ),
  });

  return res
    .status(200)
    .json(new APIResponse(
      200,
      {},
      "Verification email has been sent to your email."
    ))
})

//refreshing access token
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

  try {
    if (!incomingRefreshToken) {
      throw new APIErrors(401, "Unauthorized request")
    }
    const decodedRefreshToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    )
    const user = await User.findById(decodedRefreshToken?._id)
    if (!user) {
      throw new APIErrors(401, "Invalid refresh token")
    }
    if (incomingRefreshToken !== user?.refreshToken) {
      throw new APIErrors(401, "Refresh token has expired")
    }

    const options = {
      httpOnly: true,
      secure: true
    }

    const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshToken(user?._id)
    user.refreshToken = newRefreshToken;
    await user.save()

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(new APIResponse(
        200,
        { accessToken, refreshToken: newRefreshToken },
        "Refreshed access token"
      ))

  } catch (error) {
    console.log("Couldn't refresh Access Token")
    throw new APIErrors(401, "Invalid refresh token")
  }
})

const forgotPasswordReq = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email })
  if (!user) {
    throw new APIErrors(404, "Couldn't find user", [])
  }

  const { unHashedToken, hashedToken, expiryDate } = user.generateTemporaryToken();
  user.forgotPasswordToken = hashedToken;
  user.forgotPasswordTokenExpire = expiryDate;
  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Password reset email",
    mailGenContent: forgotPasswordMailContent(
      user.username,
      `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`
    ),
  })

  return res
    .status(200)
    .json(new APIResponse(
      200,
      {},
      "Password reset mail has been sent to your email successfully"
    ))
})

const resetForgottenPasswordReq = asyncHandler(async (req, res) => {
  const { resetToken } = req.params
  const { newPassword } = req.body

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex")

  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordTokenExpire: { $gt: Date.now() }
  })
  if (!user) {
    throw new APIErrors(409, "Invalid or expired token")
  }

  user.forgotPasswordToken = undefined
  user.forgotPasswordTokenExpire = undefined

  user.password = newPassword
  await user.save({ validateBeforeSave: false })

  return res
    .status(200)
    .json(new APIResponse(
      200, {}, "Password reset successfully"
    ))
})

const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = await User.findById(req.user?._id)
  const isPasswordValid = await user.isPasswordCorrect(oldPassword)
  if (!isPasswordValid) {
    throw new APIErrors(400, "Incorrect old password")
  }
  user.password = newPassword
  await user.save({ validateBeforeSave: false })

  return res
    .status(200)
    .json(new APIResponse(
      200,
      {},
      "Password has been changed succesfully"
    ))
})

export {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  verifyEmail,
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordReq,
  resetForgottenPasswordReq,
  changeCurrentPassword
};