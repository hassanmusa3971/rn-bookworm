import express from "express";
import User from "../model/User.js";
import jwt from "jsonwebtoken";

const authRoutes = express.Router();

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "15d" });
};

authRoutes.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    console.log(username, email, password);
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password should be at least 6 characters long" });
    }
    if (username.length < 3) {
      return res
        .status(400)
        .json({ message: "Username should be at least 3 characters long" });
    }

    const existingEmail = await User.findOne({ email: email });
    if (existingEmail)
      return res.status(400).json({ message: "Email already exists" });

    const existingUsername = await User.findOne({ username: username });
    if (existingUsername)
      return res.status(400).json({ message: "Username already exists" });

    const profileImage = `https://api.dicebear.com/10.x/avataaars/svg?seed=${username}`;
    const user = new User({
      username,
      email,
      password,
      profileImage: profileImage,
    });
    await user.save();

    const token = generateToken(user._id);
    res.status(201).json({
      token: token,
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
      },
    });
  } catch (error) {
    console.log("Error in register route: " + error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

authRoutes.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "All fields are required" });
    const user = await User.findOne({ email: email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    //check if password is correct
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    //Generate token
    const token = generateToken(user._id);
    res.status(200).json({
      token: token,
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.log("Error in login route: ", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default authRoutes;
