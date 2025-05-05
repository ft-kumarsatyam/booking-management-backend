import { status } from 'init';
import AccountService from '../service/accountRaserpay.js';
import VenueAssignment from '../service/assignVenueToAccount.js'
import { UserRoles } from '../common/constant.js';

/**
 * Controller class to handle account-related business logic
 */
class AccountController {
    // Middleware to check admin access
    async checkAdminAccess(req, res, next) {
        const isAdmin = req.user.level <= UserRoles.ADMIN;
        if (!isAdmin) {
            return res.status(403).json({
                success: false,
                data: null,
                error: null,
                statusCode: 403,
                message: 'Forbidden: Admin access required'
            });
        }
        return next();
    }

    /**
     * Creates a new account
     * @param {Object} req - Express request object
     * @param {Object} req.body - The account data from request body
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Promise<Object>} Created account result
     */
    async createAccount(req, res, next) {
        try {
            const accountData = req.body.account_id;
            const result = await AccountService.createAccount(accountData);
            return res.status(result.statusCode || 201).json(result);
        } catch (error) {
            return next(error)
        }
    }

    /**
     * Updates an existing account
     * @param {Object} req - Express request object
     * @param {Object} req.params - URL parameters
     * @param {string} req.params.id - Account ID to update
     * @param {Object} req.body - New account data
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Promise<Object>} Updated account result
     */
    async updateAccount(req, res, next) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            const result = await AccountService.updateAccount(id, updateData);
            return res.status(result.statusCode || 200).json(result);
        } catch (error) {
            return next(error);
        }
    }

    /**
     * Deletes an account
     * @param {Object} req - Express request object
     * @param {Object} req.params - URL parameters
     * @param {string} req.params.id - Account ID to delete
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Promise<Object>} Deletion result
     */
    async deleteAccount(req, res, next) {
        try {
            const { id } = req.params;
            const result = await AccountService.deleteAccount(id);
            return res.status(result.statusCode || 200).json(result);
        } catch (error) {
            return next(error);
        }
    }

    /**
     * Retrieves all accounts with optional filtering and pagination
     * @param {Object} req - Express request object
     * @param {Object} req.query - Query parameters for filtering and pagination
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Promise<Object>} List of accounts
     */
    async getAccounts(req, res, next) {
        try {
            const queryParams = req.query;
            const result = await AccountService.getAccounts(queryParams);
            return res.status(result.statusCode || 200).json(result);
        } catch (error) {
            return next(error);
        }
    }

    /**
     * Retrieves a single account by ID
     * @param {Object} req - Express request object
     * @param {Object} req.params - URL parameters
     * @param {string} req.params.id - Account ID to retrieve
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Promise<Object>} Account details
     */
    async getAccountById(req, res, next) {
        try {
            const { id } = req.params;
            const result = await AccountService.getAccountById(id);
            return res.status(result.statusCode || 200).json(result);
        } catch (error) {
            return next(error);
        }
    }

    /**
     * Assigns a venue to an account
     * @param {Object} req - Express request object
     * @param {Object} req.body - Request body containing venue and account IDs
     * @param {string} req.body.venueId - ID of the venue to assign
     * @param {string} req.body.accountId - ID of the account to assign to
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Promise<Object>} Assignment result
     */
    async assignVenueToAccount(req, res, next) {
        try {
            const { venue_id, account_id } = req.body;
            const result = await VenueAssignment.assignVenueToAccount(venue_id, account_id);
            return res.status(result.statusCode || 200).json(result);
        } catch (error) {
            return next(error);
        }
    }

    /**
     * Gets all venue assignments with related account and cluster details
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Promise<Object>} List of venue assignments
     */
    async getVenueAssignments(req, res, next) {
        try {
            const result = await VenueAssignment.getAllVenueAssignments();
            return res.status(result.statusCode || 200).json(result);
        } catch (error) {
            return next(error);
        }
    }
}

export default new AccountController();
