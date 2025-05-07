import Account from '../models/payment/account.js';
import razerPay from './razerPay.js';
import Logger from '../utils/logger.js'
class AccountService {
    async createAccount(accountData) {
        const source = 'AccountService.createAccount';
        try {

            let accountDetails = await razerPay.getAccountDetails(accountData);
            if (!accountDetails.success){
                Logger.error('Error creating account', { data: accountData, error: accountDetails.message, source });
                return accountDetails
            }
            // accountDetails?.data?.created_at = Math.floor(Date.now() / 1000);
            const account = await Account.create(accountDetails.data, { logging : true });
            return {
                success: true,
                data: account,
                message: 'Account created successfully',
                statusCode: 201
            };
        } catch (err) {
            Logger.error('Error creating account', { data: accountData, error: err.message, source });
            throw err;
        }
    }

    async updateAccount(id, updateData) {
        const source = 'AccountService.updateAccount';
        try {
            const account = await Account.findByPk(id);
            if (!account) {
                return {
                    success: false,
                    message: 'Account not found',
                    statusCode: 404
                };
            }

            await account.update(updateData);
            return {
                success: true,
                data: account,
                message: 'Account updated successfully',
                statusCode: 200
            };
        } catch (err) {
            Logger.error('Error updating account', { data: { id, updateData }, error: err.message, source });
            throw err;
        }
    }

    async deleteAccount(id) {
        const source = 'AccountService.deleteAccount';
        try {
            const account = await Account.findByPk(id);
            if (!account) {
                return {
                    success: false,
                    message: 'Account not found',
                    statusCode: 404
                };
            }

            await account.destroy();
            return {
                success: true,
                message: 'Account deleted successfully',
                statusCode: 200
            };
        } catch (err) {
            Logger.error('Error deleting account', { data: { id }, error: err.message, source });
            throw err;
        }
    }

    async getAccounts(query) {
        const source = 'AccountService.getAccounts';
        try {
            const { page = 1, limit = 10, type, status, business_type } = query;

            const whereClause = {};
            if (type) whereClause.type = type;
            if (status) whereClause.status = status;
            if (business_type) whereClause.business_type = business_type;

            const offset = (page - 1) * limit;

            const { count: totalItems, rows } = await Account.findAndCountAll({
                where: whereClause,
                limit: parseInt(limit),
                offset: parseInt(offset),
                order: [['createdAt', 'DESC']],
                raw: true
            });

            const totalPages = Math.ceil(totalItems / limit);

            return {
                totalItems,
                totalPages,
                currentPage: parseInt(page),
                itemsPerPage: parseInt(limit),
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
                success: true,
                data: rows,
                message: 'Accounts retrieved successfully',
                statusCode: 200
            };
        } catch (err) {
            Logger.error('Error fetching accounts', { data: query, error: err.message, source });
            throw err;
        }
    }

    async getAccountById(id) {
        const source = 'AccountService.getAccountById';
        try {
            const account = await Account.findByPk(id, { raw: true });
            if (!account) {
                return {
                    success: false,
                    message: 'Account not found',
                    statusCode: 404
                };
            }

            return {
                success: true,
                data: account,
                message: 'Account retrieved successfully',
                statusCode: 200
            };
        } catch (err) {
            Logger.error('Error fetching account', { data: { id }, error: err.message, source });
            throw err;
        }
    }
}

export default new AccountService();
