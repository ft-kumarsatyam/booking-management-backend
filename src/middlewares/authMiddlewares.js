import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

const verifyToken = (token) => {
    return jwt.verify(token, JWT_SECRET);
};
export function movieToNew(req, res, next) {
    if (!req.user) { req.user = {} }
    if (!req.query.userid) {
        return res.status(401).json({ success: false, error: "No token or userid provided" });
    }
    req.user.id = req.query.userid;
    next()
}
export const authMiddleware = (req, res, next) => {
    const token = req.header("Authorization");
    if (!token) return res.status(401).json({ success: false, message: "Access Denied" });
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch (error) {
        res.status(400).json({ success:false ,message: "Invalid Token" });
    }
};
export const authH = (req, res, next) => {
    const token = req.headers?.authorization || req.query.auth;
    if (!token) return res.status(401).json({ success: false, error: "No token provided" });
    try {
        const decoded = verifyToken(token);
        // Extract user data from decoded token with fallbacks to null
        req.user = {
            id: decoded?.id ?? null,
            role_id: decoded?.user_level ?? decoded?.level ?? null,
            level: decoded?.user_level ?? decoded?.level ?? null,
            venue_id: null,
            iat: decoded?.iat ?? null,
            exp: decoded?.exp ?? null,
            email: decoded?.email ?? null,
            role: decoded?.role ?? null,
            user_level: decoded?.user_level ?? null,
            user_category_main: decoded?.user_category_main ?? null,
            category_type: decoded?.category_type ?? null,
            sub_category_type: decoded?.sub_category_type ?? null
        }
        return next();
    } catch (error) {
        res.status(401).json({ success: false, error: "Invalid token",  error });
    }
};
export const auth = (req, res, next) => {
    const token = req.headers.authorization || req.query.auth;
    if (!token) {
        // If no token, try movieToNew flow instead
        if (req.query.userid) {
            return movieToNew(req, res, next);
        }
        return res.status(401).json({ success: false, error: "No token or userid provided" });
    }
    try {
        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        if (req.query.userid) {
            return movieToNew(req, res, next);
        }
        res.status(401).json({ success: false, error: "Invalid token",  error });

    }
};

export const ifauth = (req, res, next) => {
    try {
        const token = req.headers.authorization || req.query.auth;
        if (!token || token == 'null') return next();
        const decoded = verifyToken(token);
        req.user = decoded;
        return next();
    } catch (error) {
        res.status(401).json({ success: false ,error: "Invalid token",error_message: error.message });
    }
};