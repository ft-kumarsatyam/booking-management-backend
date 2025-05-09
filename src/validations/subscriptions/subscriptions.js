// validation/subscriptionValidation.js
import Joi from 'joi';

const subscriptionSchema = Joi.object({
    name: Joi.string().pattern(/^[a-zA-Z\s]+$/).required().messages({
        'string.pattern.base': 'Name can only contain letters and spaces.'
    }),
    subscription_plan_type: Joi.string().allow('').optional(),
    sport_id: Joi.number().integer().required(),
    discounts: Joi.number().min(0).optional(),
    discount_type: Joi.string().allow('').optional(),
    total_amount: Joi.number().required(),
    discount_description: Joi.string().pattern(/^[a-zA-Z0-9\s]+$/).allow('').optional().messages({
        'string.pattern.base': 'Discount Description can only contain letters and spaces.'
    }),
    subscription_status: Joi.number().valid(0, 1).required() // assuming 0/1
});

export default subscriptionSchema;
