import express from "express";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    console.log("Request body:", req.body); // Step 1

    const { username, email, password } = req.body;

    try {
        if (!username || !email || !password) {
            console.log("Missing fields"); // Step 2
            return res.status(400).json({ message: "Please fill all the fields" });
        }

        const userExists = await User.findOne({ email });
        console.log("User exists?", userExists); // Step 3

        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({ username, email, password });
        console.log("User created:", user); // Step 4

        const token = generateToken(user._id);
        console.log("Token generated:", token); // Step 5

        res.status(201).json({ id: user._id, username: user.username, email: user.email, token });
    } catch (err) {
        console.error("REGISTER ERROR:", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});


// Login
router.post('/login', async (req, res) => {
    const {email, password} = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.matchPassword(password))) {
           return res.status(401).json({ message: "Invalid Credentials" })
        }
        const token = generateToken(user._id);
        res.json({
            id: user._id,
            username: user.username,
            email: user.email,
            token,
        });
    } catch (err) {
         res.status(500).json({message: "Server error"})
    }

});

// Me
router.get("/me", protect, async (req, res) => {
   res.status(200).json(req.user)
 })



 // Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {expiresIn: "30d"});
};



export default router;