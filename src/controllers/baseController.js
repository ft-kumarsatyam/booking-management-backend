import sequelize from '../config/database.js';

export  default class BaseController {
  constructor() {
    this.sequelize = sequelize;
  }

  // Wraps a route handler with transaction and callback support
  transactionHandler(handler, options = {}) {
    const { useTransaction = false, callbackService = null } = options;

    return async (req, res, next) => {
      let t = null;
      if (useTransaction) {
        t = await this.sequelize.transaction();
      }

      try {
        // Call the handler with transaction (if any)
        await handler(req, res, t);
        if (useTransaction && t) {
          await t.commit();
        }
      } catch (err) {
        if (useTransaction && t) {
          await t.rollback();
        }

        // Run callback service if provided
        if (callbackService && typeof callbackService === 'function') {
          try {
            await callbackService(err, req, res);
          } catch (callbackErr) {
            return next(callbackErr);
          }
        }

        // Pass error to global error handler
        next(err);
      }
    };
  }

  async getPaginatedData(res, next, model, query, options = {}) {
    try {
      const page = parseInt(query.page, 10) || 1;
      const limit = parseInt(query.limit, 10) || 10;

      if (page < 1 || limit < 1) {
        return res.send({
          success: false,
          message: 'Page and limit must be positive integers',
        });
      }

      const offset = (page - 1) * limit;

      const { rows, count: totalItems } = await model.findAndCountAll({
        limit,
        offset,
        where: { ...options.where },
        order: options.order || [['createdAt', 'DESC']],
        ...options,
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
      });
    } catch (e) {
      console.error(e);
      return next(e);
    }
  }

  getPaginationParams(query) {
    let { page, limit } = query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;

    if (page < 1 || limit < 1) {
      throw new Error('Page and limit must be positive integers');
    }

    const offset = (page - 1) * limit;
    return { page, limit, offset };
  }

  buildResponse({ data, totalItems, page, limit }) {
    const totalPages = Math.ceil(totalItems / limit);
    return {
      success: true,
      error: null,
      message: 'Data retrieved successfully',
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


