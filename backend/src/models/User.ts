
import mongoose, { Document, Schema } from "mongoose";

export type UserRole = "Admin" | "User" | "Technician";

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    refreshToken?: string | null;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["Admin", "User", "Technician"],
            default: "User"
        },

        refreshToken: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;
