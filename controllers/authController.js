const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// @desc Register a new user
// @route POST /api/v1/auth/signup
// @access Public

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    // check if all fields are required
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ status: false, message: "All fields are required" });
    }
    // check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ status: false, message: "User already exists" });
    }
    // create user
    const user = await User.create({ name, email, password });

    if (user) {
      res.status(201).json({
        status: true,
        message: "User created successfully",
        token,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          token: generateToken(user._id),
        },
      });
    } else {
      res.status(400).json({ status: false, message: "User not created" });
    }
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
    console.log(error);
  }
};

// @desc Login a user
// @route POST /api/v1/auth/login
// @access Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    // check if all fields are required
    if (!email || !password) {
      return res
        .status(400)
        .json({ status: false, message: "All fields are required" });
    }
    // check if user exists
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }
    // check if password is correct
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ status: false, message: "Invalid password" });
    }

    res.status(200).json({
      status: true,
      message: "Login successful",
      token,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// @desc Get current logged in user
// @route GET /api/v1/auth/me
// @access Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res
      .status(200)
      .json({ status: true, message: "User fetched successfully", data: user });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};
module.exports = { signup, login, getMe };
