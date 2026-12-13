
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import type { AuthRequest } from "../middleware/authMiddleware.js";

// Generate Access Token
const generateAccessToken = (userId: string, role: string) => {
    return jwt.sign(
        { userId, role },
        process.env.JWT_SECRET as string,
        { expiresIn: "15m" }
    );
};

// Generate Refresh Token
const generateRefreshToken = (userId: string) => {
    return jwt.sign(
        { userId },
        process.env.JWT_REFRESH_SECRET as string,
        { expiresIn: "7d" }
    );
};


// ==========================================
// REGISTER USER (PUBLIC)
// User Role Only
// ==========================================

export const registerUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password"
            });
        }

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input data"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "User"
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// CREATE TECHNICIAN ACCOUNT
// ADMIN ONLY
// ==========================================

export const createTechnician = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password"
            });
        }

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input data"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const technician = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "Technician"
        });

        return res.status(201).json({
            success: true,
            message: "Technician account created successfully",
            data: {
                id: technician._id.toString(),
                name: technician.name,
                email: technician.email,
                role: technician.role
            }
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// LOGIN USER
// ==========================================

export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        const user = await User.findOne({
            email: String(email).trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const accessToken = generateAccessToken(
            user._id.toString(),
            user.role
        );

        const refreshToken = generateRefreshToken(
            user._id.toString()
        );

        user.refreshToken = refreshToken;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                access_token: accessToken,
                refresh_token: refreshToken
            }
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// REFRESH ACCESS TOKEN
// ==========================================

export const refreshAccessToken = async (
    req: Request,
    res: Response
) => {
    try {
        const { refresh_token } = req.body;

        if (!refresh_token) {
            return res.status(401).json({
                success: false,
                message: "Refresh token is required"
            });
        }

        const decoded = jwt.verify(
            refresh_token,
            process.env.JWT_REFRESH_SECRET as string
        ) as { userId: string };

        const user = await User.findById(decoded.userId);

        if (!user || user.refreshToken !== refresh_token) {
            return res.status(403).json({
                success: false,
                message: "Invalid refresh token"
            });
        }

        const newAccessToken = generateAccessToken(
            user._id.toString(),
            user.role
        );

        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully",
            data: {
                access_token: newAccessToken
            }
        });

    } catch (error) {
        return res.status(403).json({
            success: false,
            message: "Invalid or expired refresh token"
        });
    }
};


// ==========================================
// LOGOUT USER
// ==========================================

export const logoutUser = async (req: Request, res: Response) => {
    try {
        const { refresh_token } = req.body;

        if (!refresh_token) {
            return res.status(400).json({
                success: false,
                message: "Refresh token is required"
            });
        }

        const user = await User.findOne({
            refreshToken: refresh_token
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Session not found"
            });
        }

        user.refreshToken = null;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET LOGGED-IN USER DETAILS
// ==========================================

export const getMyDetails = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET ALL CUSTOMER USER ACCOUNTS
// ADMIN ONLY
// ==========================================

export const getAllCustomerUsers = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const users = await User.find({
            role: "User"
        })
            .select("_id name email")
            .sort({ name: 1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            data: users.map((user) => ({
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: "User"
            }))
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET ALL TECHNICIAN ACCOUNTS
// ADMIN ONLY
// ==========================================

export const getAllTechnicians = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const technicians = await User.find({
            role: "Technician"
        })
            .select("_id name email")
            .sort({ name: 1 });

        return res.status(200).json({
            success: true,
            count: technicians.length,
            data: technicians.map((technician) => ({
                id: technician._id.toString(),
                name: technician.name,
                email: technician.email,
                role: "Technician"
            }))
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
