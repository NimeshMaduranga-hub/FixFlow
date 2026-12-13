
import { Response } from "express";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
import { AuthRequest } from "../middleware/authMiddleware.js";

// Create Customer - Admin Only
export const createCustomer = async (req: AuthRequest, res: Response) => {
    try {
        const { userId, name, phone, email, address } = req.body;

        if (!name || !phone || !email || !address) {
            return res.status(400).json({
                success: false,
                message: "All customer fields are required"
            });
        }

        // Check whether the selected User Account exists
        if (userId) {
            const user = await User.findById(userId);

            if (!user || user.role !== "User") {
                return res.status(404).json({
                    success: false,
                    message: "Valid Customer User Account not found"
                });
            }

            // Prevent linking one User Account to multiple Customers
            const existingCustomer = await Customer.findOne({ userId });

            if (existingCustomer) {
                return res.status(409).json({
                    success: false,
                    message: "This User Account is already linked to a Customer"
                });
            }
        }

        const customer = await Customer.create({
            userId: userId || null,
            name,
            phone,
            email: email.toLowerCase().trim(),
            address
        });

        return res.status(201).json({
            success: true,
            message: "Customer created successfully",
            data: customer
        });

    } catch (error: any) {
        console.error("CREATE CUSTOMER ERROR:", error);

        return res.status(400).json({
            success: false,
            message: error.code === 11000
                ? "Duplicate customer information"
                : error.message
        });
    }
};


// Get All Customers
export const getAllCustomers = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        // Admin can view all Customers
        if (req.user.role === "Admin") {
            const customers = await Customer.find();

            return res.status(200).json({
                success: true,
                data: customers
            });
        }

        // Customer can view only their own Customer Record
        if (req.user.role === "User") {
            const customer = await Customer.findOne({
                userId: req.user.userId
            });

            return res.status(200).json({
                success: true,
                data: customer ? [customer] : []
            });
        }

        return res.status(403).json({
            success: false,
            message: "Access denied"
        });

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get Customer By ID
export const getCustomerById = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        let customer;

        if (req.user.role === "Admin") {
            customer = await Customer.findById(req.params.id);
        } else if (req.user.role === "User") {
            customer = await Customer.findOne({
                _id: req.params.id,
                userId: req.user.userId
            });
        } else {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: customer
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// Update Customer - Admin Only
export const updateCustomer = async (req: AuthRequest, res: Response) => {
    try {
        const { name, phone, email, address } = req.body;

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            {
                name,
                phone,
                email: email?.toLowerCase().trim(),
                address
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Customer updated successfully",
            data: customer
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// Delete Customer - Admin Only
export const deleteCustomer = async (req: AuthRequest, res: Response) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Customer deleted successfully"
        });

    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
