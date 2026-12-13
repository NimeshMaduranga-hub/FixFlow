
import mongoose, { Document, Schema } from "mongoose";

export type RepairStatus =
    | "Pending"
    | "In Progress"
    | "Completed"
    | "Unable to Repair";

export interface IRepairJob extends Document {
    customer: mongoose.Types.ObjectId;

    deviceName: string;
    deviceType: string;
    problem: string;

    // Existing technician name (backward compatibility)
    technician: string;

    // New technician account reference
    technicianId?: mongoose.Types.ObjectId;

    status: RepairStatus;

    estimatedCost: number;

    // Reason or details about the repair result
    resolutionNote?: string;

    // Date when the repair was completed or marked unable
    completedAt?: Date;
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

        // Keep old technician name field
        technician: {
            type: String,
            required: true,
            trim: true
        },

        // Connect repair job with a real Technician account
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
                "Unable to Repair"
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
