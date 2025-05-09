import Joi from 'joi';

const pick = (object, keys) => {
    return keys.reduce((obj, key) => {
        if (object && Object.prototype.hasOwnProperty.call(object, key)) {
            obj[key] = object[key];
        }
        return obj;
    }, {});
};

const validate = (schema) => (req, res, next) => {
    const validSchema = pick(schema, ['params', 'query', 'body']);
    const object = pick(req, Object.keys(validSchema));

    if (object.body) {
        Object.keys(object.body).forEach(key => {
            if (!isNaN(object.body[key])) {
                object.body[key] = (object.body[key]);
            }
        });
    }

    const { value, error } = Joi.compile(validSchema)
        .prefs({ errors: { label: 'key' }, abortEarly: false })
        .validate(object);

    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(', ');
        return res.status(400).send({ error: errorMessage, success: false });
    }
    Object.assign(req, value);
    next();
};
export default validate; 