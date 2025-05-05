import sequelize from '../config/database.js';
import { Sequelize } from 'sequelize';

export class BaseService {
  static async runQuery(query, replacements = {}, option = {}) {
    try {
      const result = await sequelize.query(query, {
        replacements,
        type: Sequelize.QueryTypes.SELECT,
        logging: false,
        ...option
      });
      return result;
    } catch (error) {
      console.error('Database Query Error:', error.message);
      throw error;
    }
  }
}

export default class ExtService extends BaseService {
    static async getCountries(req, res, next) {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    error: "ID parameter is required"
                });
            }

            const sqlQuery = `
                SELECT 
                    id,
                    name
                FROM 
                    countries
                WHERE id = :id
                ORDER BY name ASC
            `;
            const data = await BaseService.runQuery(sqlQuery, { id });
            
            return res.status(200).json({
                success: true,
                data,
                error: null
            });
        } catch (error) {
          return next(error)
        }
    }

    static async getStates(req, res, next) {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    error: "ID parameter is required"
                });
            }

            const sqlQuery = `
                SELECT 
                    id,
                    name,
                    country_id
                FROM 
                    states
                WHERE country_id = :id
                ORDER BY name ASC
            `;
            const data = await BaseService.runQuery(sqlQuery, { id });
            return res.status(200).json({
                success: true,
                data,
                error: null
            });
        } catch (error) {
            return next(error)
        }
    }

    static async getDistricts(req, res, next) {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    error: "ID parameter is required"
                });
            }

            const sqlQuery = `
                SELECT 
                    id,
                    name
                FROM 
                    districts
                WHERE state_id = :id
                ORDER BY name ASC
            `;
            const data = await BaseService.runQuery(sqlQuery, { id });
            
            return res.status(200).json({
                success: true,
                data,
                error: null
            });
        } catch (error) {
            return next(error)
        }
    }
    static async getBanners(req, res, next) {
        try {
         
            const sqlQuery = ` SELECT * FROM vmsb_banners where is_active = true order by number ASC`;
            const data = await BaseService.runQuery(sqlQuery);
            
            return res.status(200).json({
                success: true,
                data,
                error: null
            });
        } catch (error) {
            return next(error)
        }
    }
    static async createBanner(req, res, next) {
        try {
            const { title, number, image_url, is_active = true } = req.body;

            if (!title || !image_url) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    error: "Title and image URL are required"
                });
            }

            // Insert into DB without RETURNING
            const insertQuery = `
              INSERT INTO vmsb_banners 
              (title, image_url, is_active, number)
              VALUES (:title, :image_url, :is_active, :number)
            `;

            await BaseService.runQuery(
                insertQuery,
                { title, image_url, is_active,number },
                { type: Sequelize.QueryTypes.INSERT }
            );

            // Now fetch last inserted record
            const [data] = await BaseService.runQuery(
                `SELECT * FROM vmsb_banners WHERE id = LAST_INSERT_ID()`,
                {},
                { type: Sequelize.QueryTypes.SELECT }
            );

            return res.status(201).json({
                success: true,
                data,
                error: null
            });

        } catch (error) {
            // console.log(error, "error");
            return next(error);
        }
    }

    static async updateBanner(req, res, next) {
        try {
            const { id } = req.params;
            const { title, description, image_url, is_active } = req.body;

            if (!id) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    error: "Banner ID is required"
                });
            }

            const updateQuery = `
                UPDATE vmsb_banners 
                SET 
                    title = :title,
                    description = :description,
                    image_url = :image_url,
                    is_active = :is_active,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = :id
                RETURNING *
            `;

            const data = await BaseService.runQuery(
                updateQuery, 
                { 
                    id,
                    title,
                    description,
                    image_url,
                    is_active
                },
                { type: Sequelize.QueryTypes.UPDATE }
            );

            if (!data || data.length === 0) {
                return res.status(404).json({
                    success: false,
                    data: null,
                    error: "Banner not found"
                });
            }

            return res.status(200).json({
                success: true,
                data: data[0],
                error: null
            });
        } catch (error) {
            return next(error);
        }
    }
    static async deleteBanner(req, res, next) {
        try {
            const { id } = req.params;

            if (!id) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    error: "Banner ID is required"
                });
            }

            const deleteQuery = `
                DELETE FROM vmsb_banners 
                WHERE id = :id
                RETURNING *
            `;

            const data = await BaseService.runQuery()
        } catch(err){
            next(err)
        }
    }

    static async getVersionUpdate(req, res, next) {
        try {
            const sqlQuery = `
                SELECT * 
                FROM attendence_version_update 
                where app = "uk"
                LIMIT 1
            `;
            const data = await BaseService.runQuery(sqlQuery);
            
            return res.status(200).json({
                success: true,
                data: data[0],
                error: null
            });
        } catch (error) {
            return next(error);
        }
    }
}