
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';
import Sequelize from 'sequelize';
import sequelize from '../config/database.js';
import { generateToken, verifyToken,checkApiKey } from '../controllers/authController.js';
import i18next from '../../i18n.js';
import { bookingController } from './bookingController.js';

dotenv.config();


export const checkApiKeyTest = async (req,res) => {

    // const dataDetails  = checkApiKey(req);
    const checkapikey = req.headers['x-api-key'];
    if(checkapikey === process.env.API_SECRECT_KEY){
        return res.status(200).json({message : "all check" , checkapikey});
    }
    return res.status(500).json({message : i18next.t('checkapikeynotvalide') , checkapikey});
};

export const getAllUser = async (req, res) => {  // Corrected parameter order
    try {

        const token = req.headers['authorization']?.split(" ")[1];

        if(!token){
            return res.status(401).json({ message: "Unauthorized: No token provided" });
        }

        const decoded = verifyToken(token);
        
        if(!decoded){
            return res.status(403).json({ message : "Forbidden:Invalid token "});
        }

        const users = await User.findAll();
        
        res.status(200).json({ message: "Users fetched successfully", users });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};



// Register User
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create User
        const user = await User.create({ name, email, password: hashedPassword });
        res.status(201).json({ message: "User registered successfully", user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }

};

// Login User
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ where: { email , is_deleted : 0 } });
        if (!user) return res.status(404).json({ message: "User not found" });


        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

        // Generate JWT token
        // const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

        const token = jwt.sign({id : user.id},process.env.JWT_SECRET,{ expiresIn: "1h" });

        // res.status(401).json({ message: "User not found" });

        res.status(200).json({ message: "Login successful", token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


export const getUserProfile = async (req, res, next) => {
    try {
        const { id } = req.user;
        
    const query = `
                SELECT 
                    u.id,
                    u.name,
                    u.email,
                    rf.mobile,
                    ip.player_type,
                    d.percentage AS player_type_discount,
                    d.code_name AS athlete_level
                FROM users u
                LEFT JOIN registration_process_datas rf ON rf.id = u.registration_id
                LEFT JOIN indivisul_profiles ip ON ip.user_id = u.id
                LEFT JOIN vmsb_discounts d ON ip.player_type = d.id
                WHERE u.id = :userId
                LIMIT 1
            `;

        const [user] = await sequelize.query(query, {
            replacements: { userId: id },
            type: Sequelize.QueryTypes.SELECT,
            logging: false
        });

        if (!user) {
            return res.status(404).json({
                status: false,
                error: null,
                message: "User not found",
                data: null
            });
        }

        const [getUserDiscountQuery] = await sequelize.query(`SELECT ip.athlete_level, ud.* FROM indivisul_profiles ip LEFT JOIN vmsb_discounts ud on ip.player_type= ud.id where ip.user_id = :userId`, {
            replacements: { userId: id },
            type: Sequelize.QueryTypes.SELECT,
            logging: false
        });

        const [freePlainExpiration] = await sequelize.query(`SELECT bd.total_ammount, bd.booking_time, sp.duration_months from vmsb_booking_details bd LEFT JOIN vmsb_subscription_plans sp ON bd.subscription_plan = sp.id where user_id= :user_id AND total_ammount =:amount or subscription_plan IS NOT NULL LIMIT 1`, {
            replacements: {
                user_id: id,
                amount: 0
            },
            type: Sequelize.QueryTypes.SELECT,
            logging: false
        })

            const [bookings] = await sequelize.query(`SELECT *
                        FROM vmsb_booking_details
                        WHERE user_id = :userId
                        AND booking_status != 'Pending'
                        AND (applied_discount IS NOT NULL AND applied_discount != 0)
                        ORDER BY booking_time DESC;`, {
            replacements: { userId: id },
            type: Sequelize.QueryTypes.SELECT,
            logging: false
        });
        
        let isExpired;
        
        if(freePlainExpiration && !bookings){
            isExpired = bookingController.checkBookingExpiry(freePlainExpiration.booking_time, freePlainExpiration.duration_months) || true;
        }
                
        let expiration_message = isExpired ? "Free plan available!" : "The free plan has already been used. You can access this feature after the expiration of the free plan.";

        const userWithDiscountInfo = {...user, discount : {...getUserDiscountQuery, percentage: isExpired ? getUserDiscountQuery.percentage : 0}, planStatus: {
            is_free_plan_available: isExpired,
            athlete_level: getUserDiscountQuery.athlete_level,
            message: expiration_message,
            is_checked: isExpired
        } };

        return res.status(200).json({
            status: true,
            error: null,
            message: "User fetched successfully",
            data: userWithDiscountInfo
        });
    } catch (error) {
        console.log("error: ", error)
        return next(error);
    }
};

