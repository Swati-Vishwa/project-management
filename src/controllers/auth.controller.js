import APIResponse from "../utils/API-Response.js";
import APIErrors from "../utils/API-Errors.js";
import asyncHandler from "../utils/async-handler.js";
import { User } from "../models/user.model.js";
import { sendEmail, emailVarificationMailContent } from "../utils/mail.js";

const genereateAccessAndRefreshToken = async (userId) => {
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

  const user = await User.create({ email, username, password, isEmailVarified: false, });

  const { unHashedToken, hashedToken, expiryDate } = user.generateTemporaryToken();

  user.emailVarificationToken = hashedToken;
  user.emailVarificationTokenExpire = expiryDate;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please varify your email",
    mailGencontent: emailVarificationMailContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/email-varify/${unHashedToken}`
    ),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVarificationToken -emailVarificationTokenExpire"
  );
  console.log("user for console", createdUser)

  if (!createdUser) throw new APIErrors(500, "Couldn't create user");

  return res
    .status(200)
    .json(
      new APIResponse(
        200,
        { user: createdUser },
        "User created successfully and varification email has been sent."
      )
    );
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;
  console.log(email, username)
  if (!email) {
    throw new APIErrors(400, "Email is required")
  }
  const user = await User.findOne({ email })
  if(!user){
    throw new APIErrors(400, "User doesn't exist")
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if(!isPasswordValid){
    throw new APIErrors(400, "Password is incorrect")
  }

  const {accessToken, refreshToken} = await genereateAccessAndRefreshToken(user._id)

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVarificationToken -emailVarificationTokenExpire"
  )
  if (!loggedInUser){
    throw new APIErrors(500, "Something went wrong, couldn't get user")
  }
  const options = {
    httpOnly: true,
    secure: true
  }

  return res.status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new APIResponse(200, {user: loggedInUser, accessToken, refreshToken}, "User logged in successfully")
    )

})

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: ""
      }
    },
    {
      returnDocument: "after",
      runValidators: false
    }
  )
  const options = {
    httpOnly: true,
    secure: true
  }

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(
      new APIResponse(200, {}, "User logged out successfully")
    )
})

export { registerUser, loginUser, logoutUser };
