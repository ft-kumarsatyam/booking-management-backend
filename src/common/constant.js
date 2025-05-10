export const ERROR_CONSTANTS = {
    CODE_ALREADY_EXISTS: {
        errorCode: "ERR001",
        message: "Code already exists",
        statusCode: 400
    },
    EMAIL_ALREADY_EXISTS: {
        errorCode: "ERR002",
        message: "Email already exists",
        statusCode: 400
    },
    UNAUTHORIZED_USER: {
        errorCode: "ERR003",
        message: "Unauthorized user",
        statusCode: 401
    },
    INVALID_INPUT: {
        errorCode: "ERR004",
        message: "Invalid input provided",
        statusCode: 400
    },
    RESOURCE_NOT_FOUND: {
        errorCode: "ERR005",
        message: "Resource not found",
        statusCode: 404
    },
    SERVER_ERROR: {
        errorCode: "ERR006",
        message: "Internal server error",
        statusCode: 500
    },
    DUPLICATE_ENTRY: {
        errorCode: "ERR007",
        message: "Duplicate entry detected",
        statusCode: 409
    },
    PERMISSION_DENIED: {
        errorCode: "ERR008",
        message: "Permission denied",
        statusCode: 403
    },
    INVALID_TOKEN: {
        errorCode: "ERR009",
        message: "Invalid or expired token",
        statusCode: 401
    },
    RATE_LIMIT_EXCEEDED: {
        errorCode: "ERR010",
        message: "Rate limit exceeded",
        statusCode: 429
    }
};

export const SUCCESS_CONSTANTS = {
    PASSWORD_UPDATED: {
        errorCode: "SUC006",
        message: "Password updated successfully",
        statusCode: 200
    },
    USER_LOGGED_IN: {
        errorCode: "SUC007",
        message: "User logged in successfully",
        statusCode: 200
    },
    USER_LOGGED_OUT: {
        errorCode: "SUC008",
        message: "User logged out successfully",
        statusCode: 200
    },
    USER_CREATED: {
        errorCode: "SUC009",
        message: "User created successfully",
        statusCode: 201
    },
}
export const PAYMENT_CONSTANTS = {
    CREATED: 'Created',
    PAID: 'Paid',
    FAILED: 'Failed',
    CANCELED: 'Canceled',
    PENDING: 'Pending',
    AUTHORIZED: 'Authorized',
    CAPTURED: 'Captured',
    REFUNDED: 'Refunded',
    NOT_AUTHORIZED: 'Not Authorized',
    NOT_CAPTURED: 'Not Captured',
    NOT_REFUNDED: 'Not Refunded',
    NOT_PAID: 'Not Paid',
};

export const UserRoles = {
    KTSPL: 1,
    SANJHA: 2,
    ADMIN: 3,
    SUB_ADMIN: 4,
    USER: 5,
    VENUE_MANAGER: 6,
};