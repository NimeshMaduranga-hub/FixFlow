
import { Response } from "express";
import mongoose from "mongoose";

import RepairJob from "../models/RepairJob.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
import { AuthRequest } from "../middleware/authMiddleware.js";

// ==========================================
// CREATE REPAIR JOB - ADMIN ONLY
// ==========================================

export const createRepairJob = async (req: AuthRequest, res: Response) => {
    try {
        const {
            customer,
            deviceName,
            deviceType,
            problem,
            technicianId,
            estimatedCost
        } = req.body;

        if (
            !customer ||
            !deviceName ||
            !deviceType ||
            !problem ||
            !technicianId ||
            estimatedCost === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All repair job fields are required"
            });
        }

        // Check Customer
        const customerExists = await Customer.findById(customer);

        if (!customerExists) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        // Check Technician account
        const technicianUser = await User.findOne({
            _id: technicianId,
            role: "Technician"
        });

        if (!technicianUser) {
            return res.status(404).json({
                success: false,
                message: "Technician account not found"
            });
        }

        const repairJob = await RepairJob.create({
            customer,
            deviceName,
            deviceType,
            problem,
            technician: technicianUser.name,
            technicianId: technicianUser._id,
            estimatedCost,
            status: "Pending"
        });

        return res.status(201).json({
            success: true,
            message: "Repair Job created successfully",
            data: repairJob
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET ALL ACTIVE REPAIR JOBS - ADMIN
// Finished Jobs are excluded
// ==========================================

export const getAllRepairJobs = async (req: AuthRequest, res: Response) => {
    try {
        const repairJobs = await RepairJob.find({
            status: { $ne: "Finished" }
        })
            .populate("customer")
            .populate("technicianId", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: repairJobs.length,
            data: repairJobs
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET REPAIR JOB BY ID
// ==========================================

export const getRepairJobById = async (req: AuthRequest, res: Response) => {
    try {
        const repairJob = await RepairJob.findById(req.params.id)
            .populate("customer")
            .populate("technicianId", "name email")
            .populate("finishedBy", "name email");

        if (!repairJob) {
            return res.status(404).json({
                success: false,
                message: "Repair Job not found"
            });
        }

        // Technician can only access their assigned job
        if (
            req.user?.role === "Technician" &&
            repairJob.technicianId?.toString() !== req.user.userId
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access another technician's job"
            });
        }

        return res.status(200).json({
            success: true,
            data: repairJob
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// UPDATE REPAIR JOB DETAILS - ADMIN ONLY
// ==========================================

export const updateRepairJob = async (req: AuthRequest, res: Response) => {
    try {
        const {
            customer,
            deviceName,
            deviceType,
            problem,
            technicianId,
            estimatedCost
        } = req.body;

        const repairJob = await RepairJob.findById(req.params.id);

        if (!repairJob) {
            return res.status(404).json({
                success: false,
                message: "Repair Job not found"
            });
        }

        if (repairJob.status === "Finished") {
            return res.status(400).json({
                success: false,
                message: "Finished jobs cannot be edited"
            });
        }

        if (customer !== undefined) {
            const customerExists = await Customer.findById(customer);

            if (!customerExists) {
                return res.status(404).json({
                    success: false,
                    message: "Customer not found"
                });
            }

            repairJob.customer = customer;
        }

        if (technicianId !== undefined) {
            const technicianUser = await User.findOne({
                _id: technicianId,
                role: "Technician"
            });

            if (!technicianUser) {
                return res.status(404).json({
                    success: false,
                    message: "Technician account not found"
                });
            }

            repairJob.technicianId = technicianUser._id;
            repairJob.technician = technicianUser.name;
        }

        if (deviceName !== undefined) repairJob.deviceName = deviceName;
        if (deviceType !== undefined) repairJob.deviceType = deviceType;
        if (problem !== undefined) repairJob.problem = problem;
        if (estimatedCost !== undefined) repairJob.estimatedCost = estimatedCost;

        await repairJob.save();

        await repairJob.populate("customer");
        await repairJob.populate("technicianId", "name email");

        return res.status(200).json({
            success: true,
            message: "Repair Job updated successfully",
            data: repairJob
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// DELETE REPAIR JOB - ADMIN ONLY
// ==========================================

export const deleteRepairJob = async (req: AuthRequest, res: Response) => {
    try {
        const repairJob = await RepairJob.findByIdAndDelete(req.params.id);

        if (!repairJob) {
            return res.status(404).json({
                success: false,
                message: "Repair Job not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Repair Job deleted successfully"
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET MY ASSIGNED JOBS - TECHNICIAN ONLY
// ==========================================

export const getMyAssignedRepairJobs = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const technicianId = req.user?.userId;

        if (!technicianId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const repairJobs = await RepairJob.find({
            technicianId,
            status: { $ne: "Finished" }
        })
            .populate("customer")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: repairJobs.length,
            data: repairJobs
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// UPDATE JOB STATUS - ASSIGNED TECHNICIAN
// ==========================================

export const updateMyRepairJobStatus = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const technicianId = req.user?.userId;
        const { status, resolutionNote } = req.body;

        if (!technicianId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const repairJob = await RepairJob.findById(req.params.id);

        if (!repairJob) {
            return res.status(404).json({
                success: false,
                message: "Repair Job not found"
            });
        }

        // Verify job ownership
        if (repairJob.technicianId?.toString() !== technicianId) {
            return res.status(403).json({
                success: false,
                message: "This job is not assigned to you"
            });
        }

        if (repairJob.status === "Finished") {
            return res.status(400).json({
                success: false,
                message: "This job is already finished"
            });
        }

        if (repairJob.status !== "Pending" && repairJob.status !== "In Progress") {
            return res.status(400).json({
                success: false,
                message: "This job cannot be updated again"
            });
        }

        if (!["In Progress", "Completed", "Unable to Repair"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid repair status"
            });
        }

        if (
            (status === "Completed" || status === "Unable to Repair") &&
            (!resolutionNote || !resolutionNote.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter the repair result or reason"
            });
        }

        repairJob.status = status;

        if (status === "In Progress") {
            repairJob.completedAt = null;
            repairJob.resolutionNote = "";
        }

        if (status === "Completed" || status === "Unable to Repair") {
            repairJob.resolutionNote = resolutionNote.trim();
            repairJob.completedAt = new Date();
        }

        await repairJob.save();
        await repairJob.populate("customer");

        return res.status(200).json({
            success: true,
            message: "Repair Job status updated successfully",
            data: repairJob
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// FINISH REPAIR JOB - ADMIN ONLY
// ==========================================

export const finishRepairJob = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = req.user?.userId;

        if (!adminId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const repairJob = await RepairJob.findById(req.params.id);

        if (!repairJob) {
            return res.status(404).json({
                success: false,
                message: "Repair Job not found"
            });
        }

        if (repairJob.status !== "Completed") {
            return res.status(400).json({
                success: false,
                message: "Only completed jobs can be finished"
            });
        }

        repairJob.status = "Finished";
        repairJob.finishedAt = new Date();
        repairJob.finishedBy = new mongoose.Types.ObjectId(adminId);

        await repairJob.save();

        return res.status(200).json({
            success: true,
            message: "Device handover completed successfully",
            data: repairJob
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET FINISHED JOB HISTORY - ADMIN ONLY
// ==========================================

export const getFinishedRepairJobs = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const repairJobs = await RepairJob.find({
            status: "Finished"
        })
            .populate("customer")
            .populate("technicianId", "name email")
            .populate("finishedBy", "name email")
            .sort({ finishedAt: -1 });

        return res.status(200).json({
            success: true,
            count: repairJobs.length,
            data: repairJobs
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET TECHNICIAN WORK HISTORY - ADMIN ONLY
// ==========================================

export const getTechnicianWorkHistory = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const { technicianId } = req.params;

        const technician = await User.findOne({
            _id: technicianId,
            role: "Technician"
        }).select("_id name email");

        if (!technician) {
            return res.status(404).json({
                success: false,
                message: "Technician not found"
            });
        }

        const repairJobs = await RepairJob.find({
            technicianId: technician._id
        })
            .populate("customer")
            .populate("technicianId", "name email")
            .populate("finishedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            technician,
            count: repairJobs.length,
            data: repairJobs
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
