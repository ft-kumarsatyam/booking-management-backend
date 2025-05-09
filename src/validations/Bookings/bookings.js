import Joi from 'joi';

const bookingSchema = {
    query: Joi.object({
        venu_id: Joi.string()
            .required()
            .messages({
                'string.base': 'ID must be a string',
                'string.empty': 'ID cannot be empty',
                'any.required': 'ID is required'
            }),
        slot_date: Joi.string().optional(),
        sport_id: Joi.string() // Query parameters are passed as strings
            .messages({
                'string.base': 'Sport ID must be a string',
                'string.empty': 'Sport ID cannot be empty',
                'any.required': 'Sport ID is required'
            }),
        facility_id: Joi.string() // Query parameters are passed as strings
            .messages({
                'string.base': 'Facility ID must be a string',
                'string.empty': 'Facility ID cannot be empty',
                'any.required': 'Facility ID is required'
            }),
        zone_id: Joi.string() // Query parameters are passed as strings
            .messages({
                'string.base': 'Zone ID must be a string',
                'string.empty': 'Zone ID cannot be empty',
                'any.required': 'Zone ID is required'
            })
    }).or('venueId', 'sport_id', 'facility_id', 'zone_id')
        .messages({
            'object.missing': 'Invalid request. Missing required parameters',
            'object.base': 'Request body must be an object',
            'alternatives.any': 'At least one of venueId, sport_id, facility_id, or zone_id is required'
        })
}

export {
    bookingSchema
};
