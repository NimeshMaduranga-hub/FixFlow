
import { Router, Response, NextFunction } from "express";

import {
    createRepairJob,
    getAllRepairJobs,
    getRepairJobById,
    updateRepairJob,
    deleteRepairJob,
    getMyAssignedRepairJobs,
    updateMyRepairJobStatus,
    finishRepairJob,
    getFinishedRepairJobs,
    getTechnicianWorkHistory
} from "../controllers/repairJobController.js";

import {
    protect,
    adminOnly,
    AuthRequest
} from "../middleware/authMiddleware.js";

const router = Router();


// ==========================================
// ADMIN ROUTES
// ==========================================

// Create Repair Job - Admin Only
router.post("/", protect, adminOnly, createRepairJob);

// Get All Active Repair Jobs - Admin Only
router.get("/", protect, adminOnly, getAllRepairJobs);

// Get Finished Jobs History - Admin Only
router.get("/finished", protect, adminOnly, getFinishedRepairJobs);

// Get Technician Work History - Admin Only
router.get(
    "/technician-history/:technicianId",
    protect,
    adminOnly,
    getTechnicianWorkHistory
);

// Finish Repair Job - Admin Only
router.patch(
    "/:id/finish",
    protect,
    adminOnly,
    finishRepairJob
);

// Update Repair Job Details - Admin Only
router.put(
    "/:id",
    protect,
    adminOnly,
    updateRepairJob
);

// Delete Repair Job - Admin Only
router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteRepairJob
);


// ==========================================
// TECHNICIAN ROUTES
// ==========================================

// Get My Assigned Repair Jobs - Technician Only
router.get(
    "/my-jobs",
    protect,
    (req: AuthRequest, res: Response, next: NextFunction) => {
        if (req.user?.role !== "Technician") {
            return res.status(403).json({
                success: false,
                message: "Technician access only"
            });
        }

        next();
    },
    getMyAssignedRepairJobs
);


// Update My Assigned Job Status - Technician Only
router.patch(
    "/:id/status",
    protect,
    (req: AuthRequest, res: Response, next: NextFunction) => {
        if (req.user?.role !== "Technician") {
            return res.status(403).json({
                success: false,
                message: "Technician access only"
            });
        }

        next();
    },
    updateMyRepairJobStatus
);


// ==========================================
// COMMON ROUTE
// ==========================================

// Get Repair Job By ID
// Admin or Assigned Technician
router.get(
    "/:id",
    protect,
    getRepairJobById
);


export default router;
