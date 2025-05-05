class PaginationService {
    /**
     * @desc Generic pagination handler
     * @param {Sequelize.Model} model - Sequelize model to query
     * @param {Object} query - Request query params (page, limit)
     * @param {Object} options - Additional Sequelize options (e.g., where, order)
     * @returns {Object} Paginated result
     */
    static async getPaginatedData(res, next, model, query, options = {}) {
        try{
            const page = parseInt(query.page, 10) || 1;
            const limit = parseInt(query.limit, 10) || 10;
    
            if (page < 1 || limit < 1) {
                return res.send({
                    success:false,
                    message: 'Page and limit must be positive integers'
                })
            }
    
            const offset = (page - 1) * limit;
    
            const { rows, count: totalItems } = await model.findAndCountAll({
                limit,
                offset,
                where: { ...options.where },
                order: options.order || [['createdAt', 'DESC']],
                ...options
            });
    
            const totalPages = Math.ceil(totalItems / limit);
            return res.send({
                totalItems,
                totalPages,
                currentPage: page,
                itemsPerPage: limit,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
                success: true,
                data: rows,
            })
        } catch(e){
            // console.log(e,"sdsd")
            return next(e)
        }
       
    }
    static getPaginationParams(query) {
        let { page, limit } = query;
        page = parseInt(page, 10) || 1;
        limit = parseInt(limit, 10) || 10;

        if (page < 1 || limit < 1) {
            throw new Error("Page and limit must be positive integers");
        }

        const offset = (page - 1) * limit;
        return { page, limit, offset };
    }

    static buildResponse({ data, totalItems, page, limit }) {
        const totalPages = Math.ceil(totalItems / limit);
        return {
            success: true,
            error: null,
            message: "Data retrieved successfully",
            totalItems,
            totalPages,
            currentPage: page,
            itemsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            data,
        };
    }
}

export default PaginationService;