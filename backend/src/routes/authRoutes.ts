
import { Router } from "express";

import {
    registerUser,
    createTechnician,
    loginUser,
    refreshAccessToken,
    logoutUser,
    getMyDetails,
    getAllCustomerUsers,
    getAllTechnicians
} from "../controllers/authController.js";

import {
    protect,
    adminOnly
} from "../middleware/authMiddleware.js";

const router = Router();

// Get Logged-in User Details
router.get("/me", protect, getMyDetails);

// Get All Customer User Accounts - Admin Only
router.get("/users", protect, adminOnly, getAllCustomerUsers);

// Get All Technician Accounts - Admin Only
router.get("/technicians", protect, adminOnly, getAllTechnicians);

// Register User - Public
router.post("/register", registerUser);

// Create Technician - Admin Only
router.post("/technicians", protect, adminOnly, createTechnician);

// Login User
router.post("/login", loginUser);

// Refresh Access Token
router.post("/refresh", refreshAccessToken);

// Logout User
router.post("/logout", logoutUser);

export default router;
