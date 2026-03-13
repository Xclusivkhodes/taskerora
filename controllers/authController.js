import User from "../models/User.js";
import AsyncWrapper from "../middleware/AsyncWrapper.js";
import { promisify } from "util";
import jwt from "jsonwebtoken";

//helper function for creating the jwt
const signToken = (id) => {
  // the id is what is used as something as a salt for a password
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

export const signUp = AsyncWrapper(async (req, res, next) => {
  //create the user or the new user
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
  });

  //generate the jwt secret
  const token = signToken(newUser._id);

  //send the new user
  res.status(201).json({
    message: "User Successfully created",
    token,
    data: { user: newUser },
  });
});

export const protect = AsyncWrapper(async (req, res, next) => {
  console.log("Headers:", req.headers.authorization);
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    const error = new Error(
      "You are not logged in please log in to get access.",
    );
    error.statusCode = 401;
    return next(error);
  }

  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    const error = new Error("The user belonging to this token does not exist");
    error.statusCode = 401;
    return next(error);
  }

  req.user = currentUser;
  next();
});

export const login = AsyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    const error = new Error("Please provide an email and a password");
    error.statusCode = 400;
    return next(error);
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.correctPassword(password, user.password))) {
    const error = new Error("Incorrect email or password");
    error.statusCode = 401;
    return next(error);
  }

  const token = signToken(user.id);

  res.status(200).json({
    status: "success",
    token,
  });
});
