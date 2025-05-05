import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();


const SECRET_KEY = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES_IN;

export const generateToken = (user) => {
    return jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, {
        expiresIn: EXPIRES_IN,
    });
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, SECRET_KEY);
    } catch (error) {
        return null; // Token is invalid
    }
};


export const authenticateUser = (req, res, next) => {
    const token = req.headers.authorization?.split(".")[1];

    if (!token) {
        return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(403).json({ message: "Forbidden: Invalid token" });
    }

    req.user = decoded; // Attach user details to request
    next();
};


export const checkApiKey = (req) => {
    const  apiKey = req.headers['x-api-key'];
    return res.status(200).json({message : "all check" , apiKey});
}

