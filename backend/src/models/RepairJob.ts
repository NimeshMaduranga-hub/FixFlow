
import mongoose, { Document, Schema } from "mongoose";

export type RepairStatus =
    | "Pending"
    | "In Progress"
    | "Completed"
    | "Unable to Repair"
    | "Finished";

export interface IRepairJob extends Document {
    customer: mongoose.Types.ObjectId;

    deviceName: string;
    deviceType: string;
    problem: string;

    // Existing technician name (backward compatibility)
    technician: string;

    // Technician account reference
    technicianId?: mongoose.Types.ObjectId | null;

    status: RepairStatus;

    estimatedCost: number;

    // Repair result or unable-to-repair reason
    resolutionNote?: string;

    // Date when technician completed the repair
    completedAt?: Date | null;

    // Date when Admin handed over the device
    finishedAt?: Date | null;

    // Admin who handed over the device
    finishedBy?: mongoose.Types.ObjectId | null;
}

const repairJobSchema = new Schema<IRepairJob>(
    {
        customer: {
            type: Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },

        deviceName: {
            type: String,
            required: true,
            trim: true
        },

        deviceType: {
            type: String,
            required: true,
            trim: true
        },

        problem: {
            type: String,
            required: true,
            trim: true
        },

        // Keep existing technician name field
        technician: {
            type: String,
            required: true,
            trim: true
        },

        // Connect job with a Technician account
        technicianId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: false,
            default: null
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "In Progress",
                "Completed",
                "Unable to Repair",
                "Finished"
            ],
            default: "Pending"
        },

        estimatedCost: {
            type: Number,
            required: true,
            min: 0
        },

        resolutionNote: {
            type: String,
            trim: true,
            default: ""
        },

        completedAt: {
            type: Date,
            default: null
        },

        finishedAt: {
            type: Date,
            default: null
        },

        finishedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);

const RepairJob = mongoose.model<IRepairJob>(
    "RepairJob",
    repairJobSchema
);

export default RepairJob;
