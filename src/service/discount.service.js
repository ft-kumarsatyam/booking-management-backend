import { Sequelize } from "sequelize";
import sequelize from "../config/database.js";
import DiscountApplications from "../models/Discounts/discount-applications.model.js";
import ApplicationDetails from "../models/Discounts/application-details.model.js";
import ApplicationRemarks from "../models/Discounts/application-remarks.js";
import { S3Service } from "./s3/s3.service.js";
export class DiscountService {
  s3Service;
  constructor() {
    this.s3Service = new S3Service();
  }
  //   1) apply for the discount
  applyApplication = async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const { athlete_level, medal_type } = req.body;
    const document = req?.file;
    // console.log("document: ", document);
    if (!athlete_level || !document)
      return res
        .status(400)
        .json({ message: "athlete_level and document are required" });

    const trx = await sequelize.transaction();

    try {
      const[checkAlreadyApplied] = await sequelize.query(
        `SELECT * FROM indivisul_profiles WHERE user_id = :user_id`,
        {
          replacements: {
            user_id: req.user.id,
          },
          type: Sequelize.QueryTypes.SELECT,
          transaction: trx,
        }
      );

      if (
        checkAlreadyApplied &&
        (checkAlreadyApplied.athlete_level === athlete_level)
      ) {
        await trx.rollback();
        return res.status(400).json({
          message: `Athlete already on the ${checkAlreadyApplied.athlete_level} level.`,
        });
      }
      //   const updated_athlete_level =

      const existingApplication = await this.checkExistingApplication(
        req.user.id,
        athlete_level,
        medal_type,
        trx
      );

      if (existingApplication && existingApplication.application_status !== "rejected") {
        await trx.rollback();
        return res
          .status(400)
          .json({ message: "You have already applied for a discount" });
      }

      const payload = {
        user_id: req.user.id,
        profile_id: checkAlreadyApplied.id,
        // status: status || "pending",
      };

      const [upload_doc] = await sequelize.query(
        `INSERT INTO indivisul_docs (user_id, doc_name, doc_file)
   VALUES (:user_id, :doc_name, :doc_file)`,
        {
          replacements: {
            user_id: req.user.id,
            doc_name: "discount_application",
            doc_file: document?.key,
          },
          transaction: trx,
        }
      );

      const discountApplication = await DiscountApplications.create(payload, {
        transaction: trx,
      });

      const applicationDetail = await ApplicationDetails.create(
        {
          application_id: discountApplication.id,
          document: upload_doc, // aws key should be stored
        },
        { transaction: trx }
      );

      await this.addApplicationRemark(
        discountApplication.id,
        applicationDetail.id,
        "Application submitted",
        "pending",
        athlete_level,
        medal_type,
        trx
      );

      await trx.commit();

      return res.status(201).json({
        discountApplication,
        message: "Application submitted successfully",
      });
    } catch (error) {
      // console.log(error);
      await trx.rollback();
      return res.status(500).json({ message: "Internal Server Error" });
    }
  };

  //   2) update application status
  updateApplicationStatus = async (req, res) => {
    const trx = await sequelize.transaction();
    const { application_status, remark } = req.body;
    const document = req?.file

    const applicationId = req.params.id;
    
    if(document && document?.key){
      await sequelize.query(`update indivisul_docs set doc_file = :doc_file where id = (select document from vmsb_application_details where application_id = :application_id)`,{
        replacements: {
          doc_name: "discount_application",
          doc_file: document.key,
          application_id: applicationId
        },
        type: Sequelize.QueryTypes.UPDATE,
        transaction: trx,
      })
    }

    try {
      const [existingApplication] = await sequelize.query(
        `select 
        da.*, 
        ad.id as application_details_id,
        ar.application_status,
        ar.medal_type,
        ar.applied_for, ar.remark from vmsb_discount_applications da 
        JOIN vmsb_application_remarks ar ON da.id = ar.application_id 
        JOIN vmsb_application_details ad ON da.id = ad.application_id
        where da.id = :application_id 
        ORDER BY ar.createdAt DESC`,
        {
          replacements: {
            application_id: applicationId,
          },
          type: Sequelize.QueryTypes.SELECT,
          transaction: trx,
        }
      );

      if (!existingApplication) {
        await trx.rollback()
        return res.status(404).json({ message: "Application not found" });
      }

      const excludedTypes = ["approved", "rejected"];

      //check whether application is already in approved or rejected state
      if (
        existingApplication &&
        excludedTypes.includes(existingApplication.application_status)
      ) {
        await trx.rollback();
        return res.status(400).json({
          message: `Your application has already been ${existingApplication.application_status}`,
        });
      }

      // check if the new status is the same as the current status
      if (existingApplication.application_status === application_status) {
        await trx.rollback();
        return res.status(400).json({
          message: `Application already in ${application_status} state.`,
        });
      }

      const { dataValues } = await this.addApplicationRemark(
        existingApplication.id,
        existingApplication.application_details_id || null,
        remark,
        application_status,
        existingApplication.applied_for,
        existingApplication.medal_type,
        trx
      );

      // if application is approved then update the athlete level in indivisul_profiles table
      if (dataValues.application_status == "approved") {
        dataValues.applied_for
        await sequelize.query(
          `
          UPDATE indivisul_profiles AS p
          SET 
            p.athlete_level = :athlete_level,
            p.player_type = (
              SELECT d.id 
              FROM vmsb_discounts AS d 
              WHERE d.code_name = :athlete_level
              LIMIT 1
            )
          WHERE p.id = :profile_id
          `,
          {
            replacements: {
              athlete_level: dataValues.applied_for,
              profile_id: existingApplication.profile_id,
            },
            type: Sequelize.QueryTypes.UPDATE,
            transaction: trx,
          }
        );
      }

      await trx.commit();
      return res.status(200).json({
        message: "Application status updated successfully",
      });
    } catch (error) {
      // console.log(error);
      await trx.rollback();
      return res.status(500).json({ message: "Internal Server Error" });
    }
  };

  //   3) create remark for application
  addApplicationRemark = async (
    application_id,
    application_detail_id,
    remark,
    application_status,
    applied_for,
    medal_type,
    trx
  ) => {
    try {
      const payload = {
        application_id,
        application_detail_id,
        remark,
        applied_for,
        application_status,
        medal_type,
      };
      const applicationRemark = await ApplicationRemarks.create(payload, {
        transaction: trx,
      });
      return applicationRemark;
    } catch (error) {
      // console.log("Error in addApplicationRemark:", error);
      throw error;
    }
  };

  //   4) get all applications with filters and pagination (For Admin panel)
  getAllApplications = async (req, res) => {
    const { status, page = 1, limit = 10, player_type, date, search } = req.query;

    const currentPage = parseInt(page);
    const itemsPerPage = parseInt(limit);
    const offset = (currentPage - 1) * itemsPerPage;

    const replacements = {
      status,
      player_type,
      date,
      limit: itemsPerPage,
      offset,
    };

    const whereConditions = [];
    if (status) whereConditions.push("ar.application_status = :status");
    if (player_type) whereConditions.push("ar.applied_for = :player_type");
    if (date) whereConditions.push("DATE(da.createdAt) = :date");
    if (search) {
      replacements.search = `%${search}%`;
      whereConditions.push(`(CAST(da.id AS CHAR) LIKE :search OR u.name LIKE :search)`);
    }
    const whereClause = whereConditions.length
      ? `WHERE ${whereConditions.join(" AND ")}`
      : "";

    try {
      // Fetch paginated data
      const dataQuery = `
            SELECT 
              da.id AS application_id,
              u.name AS username,
              DATE(da.createdAt) AS applied_date,
              rf.sport_name AS sport_name,
              ar.application_status,
              ar.medal_type,
              ar.applied_for AS player_type,
              ar.application_detail_id AS application_details_id
            FROM vmsb_discount_applications da
            JOIN vmsb_application_details ad ON da.id = ad.application_id
            JOIN indivisul_profiles ip ON da.profile_id = ip.id
            JOIN users u ON ip.user_id = u.id
            LEFT JOIN ref_sports_name rf ON ip.sport_id = rf.sport_id
            LEFT JOIN (
              SELECT ar1.application_id, ar1.application_status, ar1.medal_type, ar1.applied_for, ar1.application_detail_id
              FROM vmsb_application_remarks ar1
              JOIN (
                SELECT application_id, MAX(createdAt) AS latest
                FROM vmsb_application_remarks
                GROUP BY application_id
              ) ar2 ON ar1.application_id = ar2.application_id AND ar1.createdAt = ar2.latest
            ) ar ON ar.application_id = da.id
            ${whereClause}
            ORDER BY da.createdAt DESC
            LIMIT :limit OFFSET :offset;
          `;

      const data = await sequelize.query(dataQuery, {
        replacements,
        type: Sequelize.QueryTypes.SELECT,
        nest: true,
        raw: true,
      });

      const totalItems = data.length;
      const totalPages = Math.ceil(totalItems / itemsPerPage);

      return res.status(200).json({
        statusCode: 200,
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
        data: data,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  };

  // common function to check existing application
  checkExistingApplication = async (userId, athlete_level, medal_type, trx) => {
    try {
      console.log(athlete_level, medal_type);
      const [existingApplication] = await sequelize.query(
        `
        SELECT da.*, ar.application_status as application_status
        FROM vmsb_discount_applications da
        LEFT JOIN indivisul_profiles ip ON da.profile_id = ip.id
        LEFT JOIN vmsb_application_remarks ar ON da.id = ar.application_id
        WHERE da.user_id = :user_id
          AND (
            ar.medal_type = :medal_type
            AND ar.applied_for = :athlete_level
            AND ar.application_status IN ('pending', 'approved', 'rejected')
          )
        ORDER BY ar.createdAt DESC
        LIMIT 1;
        `,
        {
          replacements: {
            user_id: userId,
            athlete_level,
            medal_type,
          },
          type: Sequelize.QueryTypes.SELECT,
          transaction: trx,
        }
      );

      console.log("existingApplication:", existingApplication);
      return existingApplication;
    } catch (error) {
      console.error("Error checking existing application:", error);
      throw error;
    }
  };

  // get all applications of specific users (For User panel)
  getUserApplications = async (req, res) => {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const currentPage = parseInt(page);
    const itemsPerPage = parseInt(limit);
    const offset = (currentPage - 1) * itemsPerPage;

    try {
      // Count total applications for the user
      const countQuery = `
      SELECT COUNT(DISTINCT da.id) AS total_count
      FROM vmsb_discount_applications da
      JOIN vmsb_application_remarks ar ON da.id = ar.application_id
      WHERE da.user_id = :user_id
    `;

      const [countResult] = await sequelize.query(countQuery, {
        replacements: { user_id: userId },
        type: Sequelize.QueryTypes.SELECT,
      });

      const totalItems = countResult.total_count;
      const totalPages = Math.ceil(totalItems / itemsPerPage);

      // Fetch paginated applications
      const applications = await sequelize.query(
                `
          SELECT 
            da.id AS application_id,
            da.createdAt AS applied_date,
            ip.athlete_level AS player_type,
            rf.sport_name AS sport_name,
            ar.medal_type AS medal_type,
            ar.applied_for AS applied_for,
            ar.application_status AS application_status
          FROM vmsb_discount_applications da
          LEFT JOIN indivisul_profiles ip ON da.profile_id = ip.id
          LEFT JOIN ref_sports_name rf ON ip.sport_id = rf.sport_id
          LEFT JOIN (
              SELECT a1.*
              FROM vmsb_application_remarks a1
              INNER JOIN (
                  SELECT application_id, MAX(createdAt) AS latest_createdAt
                  FROM vmsb_application_remarks
                  GROUP BY application_id
              ) a2 
              ON a1.application_id = a2.application_id 
              AND a1.createdAt = a2.latest_createdAt
          ) ar ON da.id = ar.application_id
          WHERE da.user_id = :user_id
          ORDER BY da.createdAt DESC
          LIMIT :limit OFFSET :offset
          `,
        {
          replacements: {
            user_id: userId,
            limit: itemsPerPage,
            offset,
          },
          type: Sequelize.QueryTypes.SELECT,
          nest: true,
          raw: true,
        }
      );

      return res.status(200).json({
        statusCode: 200,
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
        applications,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  };

  // Track user application by application id
  trackApplication = async (req, res) => {
    const userId = req.user.id;
    const applicationId = req.params.id;
    try {
      const [application] = await sequelize.query(
        `SELECT 
     da.id AS application_id,
     da.createdAt AS applied_date,
     da.user_id AS user_id,
     JSON_ARRAYAGG(
       JSON_OBJECT(
         'applied_on', ar.createdAt,
         'application_status', ar.application_status,
         'applied_for', ar.applied_for,
         'remark', ar.remark,
         'medal_type', ar.medal_type
       )
     ) AS application_track
   FROM vmsb_discount_applications da
   LEFT JOIN vmsb_application_remarks ar ON da.id = ar.application_id
   WHERE da.id = :application_id AND da.user_id = :user_id`,
        {
          replacements: {
            user_id: userId,
            application_id: applicationId,
          },
          type: Sequelize.QueryTypes.SELECT,
          nest: true,
          raw: true,
        }
      );
      if (!application)
        return res.status(404).json({ message: "Application not found" });

      return res.status(200).json({ application });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  };

  // view application document
  viewApplicationDocument = async (req, res) => {
    // const userId = req.user.id;
    const applicationId = req.params.id;
    try {
      let document = await sequelize.query(
        `SELECT 
        ad.document AS document_key,
        idoc.*
      FROM vmsb_discount_applications da
      LEFT JOIN vmsb_application_details ad ON da.id = ad.application_id
      LEFT JOIN indivisul_docs idoc ON ad.document = idoc.id
      WHERE da.id = :application_id`,
      // AND da.user_id = :user_id
        {
          replacements: {
            // user_id: userId,
            application_id: applicationId,
          },
          type: Sequelize.QueryTypes.SELECT,
          nest: true,
          raw: true,
        }
      );

      if (document.length > 0) {
        document = await Promise.all(
          document.map(async (doc) => {
            const url = await this.s3Service.getFile(doc.doc_file);
            return {
              ...doc,
              url,
            };
          })
        );
      }

      if (!document)
        return res.status(404).json({ message: "Document not found" });

      return res.status(200).json({ document });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  };
}
