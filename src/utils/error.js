import { ERROR_CONSTANTS} from '../common/constant.js'

export default (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let errorCode = err.errorCode || ERROR_CONSTANTS.SERVER_ERROR.errorCode;

    let errorResponse = {
        success: false,
        message: message,
        error: {
            name: err.name || 'Error',
            code: errorCode,
            message: '',
            details: err.details || {}
        },
        statusCode: statusCode
    };

    if (err.name === 'SequelizeUniqueConstraintError') {
        const duplicateValue = err.original.sqlMessage.match(/Duplicate entry '(.*?)'/);
        const keyName = err.original.sqlMessage.match(/for key '(.*?)'/);
        const errorMessage = duplicateValue
            ? `Value '${duplicateValue[1]}' must be unique`
            : "Value must be unique";

        return res.status(409).json({
            success: false,
            message: errorMessage,
            error: {
                name: err.name,
                code: ERROR_CONSTANTS.DUPLICATE_ENTRY.errorCode,
                details: {
                    key: keyName ? keyName[1] : 'unknown key',
                    duplicateValue: duplicateValue ? duplicateValue[1] : 'unknown value'
                }
            },
            statusCode: 409
        });
    }

    if (err.name === 'UniqueConstraintError') {
        statusCode = err.statusCode;
        errorCode = err.errorCode;
        errorResponse.message = err.message;
        errorResponse.error.code = errorCode;
        errorResponse.error.message = err.details.message || 'Duplicate entry';
        errorResponse.error.details = err.details;
        errorResponse.statusCode = statusCode;
    }

    if (err.name === 'NotFoundError') {
        statusCode = err.statusCode;
        errorCode = err.errorCode;
        errorResponse.message = err.message;
        errorResponse.error.code = errorCode;
        errorResponse.error.message = 'The requested resource could not be found';
        errorResponse.statusCode = statusCode;
    }

    if (err.name === 'SequelizeForeignKeyConstraintError') {
        statusCode = 400;

        const constraintMatch = err.parent.sqlMessage.match(/CONSTRAINT `([^`]+)`/);
        const constraintName = constraintMatch ? constraintMatch[1] : 'unknown constraint';
        
        const referencedTableMatch = err.parent.sqlMessage.match(/REFERENCES `([^`]+)`/);
        const referencedTable = referencedTableMatch ? referencedTableMatch[1] : 'unknown table';
        
        const referencedFieldMatch = err.parent.sqlMessage.match(/`([^`]+)`\)\s+ON/);
        const referencedField = referencedFieldMatch ? referencedFieldMatch[1] : 'id';
        
        // Create a more helpful error message
        let userMessage = `The ${err.fields ? err.fields[0] : 'foreign key'} you provided doesn't exist in the ${referencedTable} table.`;
        
        // For common tables, provide more specific guidance
        if (referencedTable === 'vms_venues') {
            userMessage = `The venue ID provided doesn't exist. Please use a valid venue ID.`;
        } else if (referencedTable === 'vms_facilities') {
            userMessage = `The facility ID provided doesn't exist. Please use a valid facility ID.`;
        } else if (referencedTable === 'vms_zones') {
            userMessage = `The zone ID provided doesn't exist. Please use a valid zone ID.`;
        } else if (referencedTable === 'users') {
            userMessage = `The user ID provided doesn't exist. Please use a valid user ID.`;
        }
        
        errorResponse.message = userMessage;
        errorResponse.error.code = ERROR_CONSTANTS.INVALID_INPUT.errorCode;
        errorResponse.error.message = 'Foreign key constraint violation';
        errorResponse.error.details = {
            table: err.table || 'unknown',
            field: err.fields ? err.fields[0] : 'unknown field',
            constraint: constraintName,
            referencedTable: referencedTable,
            referencedField: referencedField,
            sqlMessage: err.parent.sqlMessage
        };
        errorResponse.statusCode = statusCode;
    }

    res.status(statusCode).json(errorResponse);
};