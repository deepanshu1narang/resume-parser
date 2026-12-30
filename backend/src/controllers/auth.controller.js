const UserModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { USERNAME_REGEX, PASSWORD_REGEX, EMAIL_REGEX } = require("../constants");
const TokenBlacklistModel = require("../models/blacklist.model");
const { getTokenFromRequest } = require("../utils/utils");

/** Helper functions */
async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

function getJWTtoken(user) {
  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    {
      expiresIn: "3h",
    },
  );
  return token;
}

function setCookie(req, res, token) {
  if (req.headers["x-auth-mode"] === "token") return;

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false, // true once served over HTTPS
    maxAge: 3 * 60 * 60 * 1000, // 3h, matches expiresIn
  });
}
/** Helper functions */

/**
 * @name registerUserController
 * @description register a new user - expects username, email, name, age (optional) and password
 * @access Public
 */
async function registerUserController(req, res) {
  const { name, username, email, password, age } = req.body;

  if (!name || !username || !email || !password)
    return res.status(400).json({
      message: "Please provide name, email, password and email",
    });

  const isUserAlreadyExists = await UserModel.findOne({
    $or: [{ email }, { username }],
  });

  if (isUserAlreadyExists) {
    return res.status(400).json({
      message: "Account already exists with this username or email address!",
    });
  }

  if (!USERNAME_REGEX.test(username))
    return res.status(400).json({
      message:
        "Username must be 3-20 characters: letters, numbers, _ and . only",
    });

  if (!PASSWORD_REGEX.test(password))
    return res.status(400).json({
      message:
        "Password must be at least 8 characters with an uppercase letter, a lowercase letter, a number and a special character",
    });

  if (!EMAIL_REGEX.test(email))
    return res
      .status(400)
      .json({ message: "Please provide a valid email address" });

  const hash = await hashPassword(password);

  const user = await UserModel.create({
    name,
    email,
    username,
    password: hash,
    age,
  });

  const token = getJWTtoken(user);

  setCookie(req, res, token);

  return res.status(201).json({
    message: "User created successfully",
    user: {
      id: user._id,
      username: user.username,
      name: user.name,
      token,
    },
  });
}

/**
 * @name loginUserController
 * @description logs in an existing user - expects username/email, and password
 * @access Public
 */
async function loginUserController(req, res) {
  const { identifier, password } = req.body;

  const isEmail = EMAIL_REGEX.test(identifier);
  const query = isEmail
    ? { email: identifier.toLowerCase() }
    : { username: identifier };

  console.log(query);

  const user = await UserModel.findOne(query);

  console.log(user);

  if (!user) {
    return res.status(400).json({
      message: "Invalid email/username or password |||||| user not found",
    });
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect)
    return res.status(400).json({
      message: "Invalid email/username or password",
    });

  const token = getJWTtoken(user);

  setCookie(req, res, token);

  return res.status(200).json({
    message: "User logged in successfully",
    user: {
      id: user._id,
      username: user.username,
      name: user.name,
      token,
    },
  });
}

async function getProfileDetails(req, res) {
  const user = await UserModel.findById(req.user.id);
  res.status(200).json({
    name: user.name,
    email: user.email,
    username: user.username,
    age: user.age,
  });
}

async function handleSignOut(req, res) {
  const token = getTokenFromRequest(req);

  if (token) {
    const decodedToken = jwt.decode(token);
    const expiresAt = new Date(decodedToken.exp * 1000);
    await TokenBlacklistModel.create({ token, expiresAt });
  }

  res.clearCookie("token");

  res.status(200).json({
    message: "user signed out successfully",
  });
}

module.exports = {
  registerUserController,
  loginUserController,
  getProfileDetails,
  handleSignOut,
};
