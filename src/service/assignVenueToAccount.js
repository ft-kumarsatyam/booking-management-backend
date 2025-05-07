import cluster from '../models/venue/M.cluster.js';
import venue from '../models/venue/M.venue.js';
import account from '../models/payment/account.js';
import sequelize from '../config/database.js';

class VenueAssignment {
    async assignVenueToAccount(venueId, accountId) {
        try {
            // Check if venue exists
            const venueExists = await venue.findOne({ _id: venueId });
            if (!venueExists) {
                return {
                    status: false,
                    message: 'Venue not found',
                    statusCode: 404
                };
            }

            // Check if account exists
            const accountExists = await account.findOne({ _id: accountId });
            if (!accountExists) {
                return {
                    status: false,
                    message: 'Account not found',
                    statusCode: 404
                };
            }
            
            // Create new assignment by updating venue
            const assignment = await venue.update(
                {
                    account_id: accountId
                },
                {
                    where: { id: venueId },
                    returning: true
                }
            );
            return {
                status: true,
                data: assignment,
                message: 'Venue successfully assigned to account',
                statusCode: 200
            };
        } catch (error) {
            return {
                status: false,
                message: error.message,
                statusCode: 500
            };
        }
    }

    async getAllVenueAssignments() {
        try {
            const assignments = await venue.findAll({
                where: {
                    is_deleted: false
                },
                attributes: ['id', 'venue_name', 'venue_code', 'account_id', 'cluster_id']
            });

            let accounts  = await account.findAll({})

            if (!assignments || assignments.length === 0) {
                return {
                    status: true,
                    data: [],
                    statusCode: 200
                };
            }

            return {
                status: true,
                data: {
                    venues: assignments,
                    accounts
                },
                statusCode: 200
            };
        } catch (error) {
            return {
                status: false,
                message: error.message,
                statusCode: 500
            };
        }
    }
}

export default new VenueAssignment();
