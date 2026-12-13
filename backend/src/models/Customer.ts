
import mongoose, { Document, Schema } from "mongoose";

export interface ICustomer extends Document {
    userId?: mongoose.Types.ObjectId;
    name: string;
    phone: string;
    email: string;
    address: string;
}

const customerSchema = new Schema<ICustomer>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        phone: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        address: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const Customer = mongoose.model<ICustomer>(
    "Customer",
    customerSchema
);

export default Customer;
