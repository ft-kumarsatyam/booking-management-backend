// validation/subscriptionValidation.js
import Joi from 'joi';

const editslotsSchema = Joi.object({
    // name: Joi.string().pattern(/^[a-zA-Z\s]+$/).required().messages({
    //     'string.pattern.base': 'Name can only contain letters and spaces.'
    // }),
    // type: Joi.string().allow('').optional(),
    sport_id: Joi.number().integer().required(),
    slot_name: Joi.string().optional(),
    // slot_name: Joi.string().pattern(/^[a-zA-Z0-9\s]+$/).allow('').optional().messages({
    //     'string.pattern.base': 'Discount Description can only contain letters and spaces.'
    // }),
    cluster_id: Joi.string().optional(),
    venue_id: Joi.number().required(),
    zone_id: Joi.number().required(),
    facility_id: Joi.number().required(),
    slot_to_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).invalid("0000-00-00")
                        .custom((value, helpers) => {
                            const inputDate = new Date(value);
                            const today = new Date();

                            // Normalize both dates to ignore time
                            inputDate.setHours(0, 0, 0, 0);
                            today.setHours(0, 0, 0, 0);

                            if (isNaN(inputDate.getTime())) {
                            return helpers.error("any.invalid");
                            }

                            if (inputDate < today) {
                                return helpers.error("date.futureOnly", { value });
                            }

                            return value;
                        }, "Future Date Validation")
                        .messages({
                            "string.pattern.base": "Date must be in YYYY-MM-DD format.",
                            "any.invalid": "Invalid slot from date.",
                            "date.futureOnly": "Date must be in the future (not today or past).",
                        })
                        .optional(),
    slot_from_date:  Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).invalid("0000-00-00")
                        .custom((value, helpers) => {
                            const inputDate = new Date(value);
                            const today = new Date();

                            // Normalize both dates to ignore time
                            inputDate.setHours(0, 0, 0, 0);
                            today.setHours(0, 0, 0, 0);

                            if (isNaN(inputDate.getTime())) {
                            return helpers.error("any.invalid");
                            }

                            if (inputDate < today) {
                                return helpers.error("date.futureOnly", { value });
                            }

                            return value;
                        }, "Future Date Validation")
                        .messages({
                            "string.pattern.base": "Date must be in YYYY-MM-DD format.",
                            "any.invalid": "Invalid slot from date.",
                            "date.futureOnly": "Date must be in the future (not today or past).",
                        }).optional(),

    start_time: Joi.string().optional(),
    end_time: Joi.string().optional(), 

    // slot_to_time: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),
    // slot_from_time: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),

    //const relaxedRegex = /^([1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/i;

    // slot_to_time: Joi.string().pattern(/^([1-9]|1[0-2]):[0-5][0-9] (AM)$/i).required(),
    // slot_from_time: Joi.string().pattern(/^([1-9]|1[0-2]):[0-5][0-9] (PM)$/i).required(),

    // slot_to_time: Joi.string().required(),
    // slot_from_time: Joi.string().required(),
    
    slot_duration_time: Joi.string().required() ,
    total_slot : Joi.number().required(),
    ammount : Joi.number().required(),
    remarks : Joi.string().optional()

    
});

export default editslotsSchema;
