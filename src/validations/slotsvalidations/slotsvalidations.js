// validation/subscriptionValidation.js
import Joi from 'joi';

const slotsSchema = Joi.object({
    // name: Joi.string().pattern(/^[a-zA-Z\s]+$/).required().messages({
    //     'string.pattern.base': 'Name can only contain letters and spaces.'
    // }),
    // type: Joi.string().allow('').optional(),
    sport_id: Joi.number().integer().required(),
    // slot_name: Joi.number().min(0).optional(),
    slot_name: Joi.string().pattern(/^[a-zA-Z0-9\s]+$/).allow('').optional().messages({
        'string.pattern.base': 'Discount Description can only contain letters and spaces.'
    }),
    cluster_id: Joi.string().allow('').optional(),
    venue_id: Joi.number().required(),
    // zone_id: Joi.number().required(),
    facility_id: Joi.number().required(),
    slot_to_date: Joi.string().required(),
    slot_from_date: Joi.string().required(), 

    start_time: Joi.string().required(),
    end_time: Joi.string().required(), 

    // slot_to_time: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),
    // slot_from_time: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),

    //const relaxedRegex = /^([1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/i;

    // slot_to_time: Joi.string().pattern(/^([1-9]|1[0-2]):[0-5][0-9] (AM)$/i).required(),
    // slot_from_time: Joi.string().pattern(/^([1-9]|1[0-2]):[0-5][0-9] (PM)$/i).required(),

    // slot_to_time: Joi.string().required(),
    // slot_from_time: Joi.string().required(),
    
    slot_duration_time: Joi.string().required() ,
    // total_slot : Joi.number().required(),
    ammount : Joi.number().required(),
    remarks : Joi.string().optional()

    
});

export default slotsSchema;
