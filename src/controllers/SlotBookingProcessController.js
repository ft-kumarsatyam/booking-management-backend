import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Venue from '../models/User.js';
import dotenv from 'dotenv';
import { generateToken, verifyToken,checkApiKey } from './authController.js';
import { token } from 'morgan';
import i18next from '../../i18n.js';
import vmsbSlots from '../models/Slots/vmsbSlots.js';
import slotsSchema from '../validations/slotsvalidations/slotsvalidations.js';



/****
 *  title :-  get all venues detials 
 *  Description :  get all subscription of all data
 * 
 */


const getAllsubscriptions =  async (req,res) => {
    
    try {
        const subscriptionAll = await Subscription.findAll();
        if(!subscriptionAll){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

        res.status(200).json({ message: i18next.t('checkapimsgstatus') , data : subscriptionAll });
    } catch (error){
        res.status(500).json({ error:error.message});
    }
};

export default getAllsubscriptions;

