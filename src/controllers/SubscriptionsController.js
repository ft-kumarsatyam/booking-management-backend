
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';
import { generateToken, verifyToken,checkApiKey } from './authController.js';
import { token } from 'morgan';
import i18next from '../../i18n.js';
import Subscription from '../models/Subscriptions/Subscription.js';
import subscriptionSchema from '../validations/subscriptions/subscriptions.js';

// dotenv.config();


/***
 * 
 *  title : Add subscription 
 *  description : it is used to add the subscription  data 
 */



export const addSubscription = async (req,res) => {
   
    try {
        const {error} = subscriptionSchema.validate(req.body);
        if(error){
            return res.status(400).json({ error: error.details[0].message });
        }

        const subscription = await Subscription.create(req.body);
        // console.log('User saved:', subscription.toJSON());

        if(!subscription){ return res.status(404).json({message : i18next.t('subscriptionnotfound')})}
        res.status(200).json({ message:  i18next.t('successmsgdata'),data: subscription.toJSON()});

    } catch (error){
        res.status(500).json({ error:error.message});
    }
}

/***
 * 
 *  title : Edit subscription by Id
 *  description : it is used to add the subscription  data 
 */



export const editSubscription = async (req,res) => {
   
    try {
        const {error} = subscriptionSchema.validate(req.body);
        if(error){
            return res.status(400).json({ error: error.details[0].message });
        }
        const {id} = req.params;
        const subscriptioncheck = await Subscription.findByPk(id);

        const subscriptionData = await subscriptioncheck.update(req.body);
        // console.log('User saved:', subscriptionData.toJSON());

        if(!subscriptionData){ return res.status(404).json({message : i18next.t('subscriptionnotfound')})}
        res.status(200).json({ message:  i18next.t('successmsgdataUpdate'),data: subscriptionData.toJSON()});

    } catch (error){
        res.status(500).json({ error:error.message});
    }
}


/***
 * 
 *  title : update the  subscription by Id
 *  description : it is used to get the data by ID
 */

export const getSubscriptionsById = async (req, res) => {
    try {
        const {id} = req.params;
        const subscriptionDataById = await Subscription.findOne({ where: {id}});
        if(!subscriptionDataById){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

        res.status(200).json({ message: i18next.t('checkapimsgstatus') , data :subscriptionDataById});

    } catch (error){
        
        res.status(500).json({ error:error.message});

    }
};


/****
 *  title :-  get all subscription 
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






/***
 * 
 *  title : delete subscription 
 *  description : it is used to add the subscription  data 
 */



export const deleteSubscription = async (req,res) => {
   
    try {

        const {id} = req.params;
        const subscriptioncheck = await Subscription.findByPk(id);
        if(!subscriptioncheck){
            res.status(404).json({ error : i18next.t('subscriptionNotExits')});
        }
        // console.log("sibscro[topms");
        // console.log(subscriptioncheck)

        const deletedata = await subscriptioncheck.destroy({where : {id:id}});
        // console.log('User saved:', deletedata.toJSON());

        if(!deletedata){ return res.status(404).json({message : i18next.t('subscriptionnotfound')})}
        res.status(200).json({ message:  i18next.t('successmsgdataUpdate'),data: {}});

    } catch (error){
        res.status(500).json({ error:error.message});
    }
}




