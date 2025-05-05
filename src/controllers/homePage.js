import baseController from "./baseController.js";
import sequelize from "../config/database.js";
import { Sequelize } from "sequelize";
import { checkAgeLimit } from "../utils/commonUtils.js";

export default class homePageController extends baseController {

  static async getVenues(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        slot_date,
        sport_id,
        facility_id,
        cluster_id,
        search_venue,
        only_available_slots,
        sort_by
      } = req.query;

      // Input validation
      const validatedPage = Math.max(1, parseInt(page) || 1);
      const validatedLimit = Math.min(50, Math.max(1, parseInt(limit) || 10));
      const offset = (validatedPage - 1) * validatedLimit;

      const isValidDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
      if (slot_date && !isValidDate(slot_date)) {
        return res.status(400).json({ error: 'Invalid slot_date format. Expected YYYY-MM-DD' });
      }

      // Build conditions
      const conditions = ['v.venue_status = 1'];
      if (search_venue) {
        conditions.push('(v.venue_name LIKE :searchQuery OR v.venue_address LIKE :searchQuery)');
      }

      const slotConditions = ['s.slot_status = 1'];
      if (slot_date) {
        slotConditions.push('s.slot_from_date = :slot_date');
      }
      if (facility_id) {
        slotConditions.push('s.facility_id = :facility_id');
      }
      let sportConditions = '';
      if (sport_id) {
        sportConditions = 'AND f.facility_type = :sport_id';
      }
      if (cluster_id) {
        conditions.push('v.cluster_id = :cluster_id');
      }

      const replacements = {
        ...(slot_date && { slot_date }),
        ...(sport_id && { sport_id }),
        ...(facility_id && { facility_id }),
        ...(cluster_id && { cluster_id }),
        ...(search_venue && { searchQuery: `%${search_venue}%` }),
        limit: validatedLimit,
        offset
      };

      // === Build Base Query with CTEs ===
      let query = `
        WITH slots_data AS (
          SELECT 
            s.venue_id,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', s.id,
                'facility_id', s.facility_id
              )
            ) AS slots,
            CASE 
              WHEN SUM(CASE WHEN s.slot_capacity > 0 THEN 1 ELSE 0 END) > 0 
              THEN 1 
              ELSE 0 
            END AS has_capacity
          FROM vmsb_master_slots s
          INNER JOIN vms_facilities f ON f.id = s.facility_id AND f.facility_status = 1
          WHERE ${slotConditions.join(' AND ')}
          GROUP BY s.venue_id
        ),
        valid_venues AS (
          SELECT DISTINCT v.id
          FROM vms_venues v
          INNER JOIN vms_facilities f ON f.venue_id = v.id AND f.facility_status = 1 ${sportConditions}
          WHERE ${conditions.join(' AND ')}
        )
        SELECT 
          v.*,
          sd.slots,
          sd.has_capacity
        FROM vms_venues v
        INNER JOIN valid_venues vv ON vv.id = v.id
        INNER JOIN slots_data sd ON sd.venue_id = v.id
    `;

      // === Determine Sorting ===
      let orderClause = 'v.id ASC'; // default fallback
      if (sort_by === 'latest') {
        orderClause = 'v.created_at DESC';
      } else if (sort_by === 'oldest') {
        orderClause = 'v.created_at ASC';
      }
      // Add more sort options later if needed

      // === Apply ORDER BY once ===
      query += ` ORDER BY ${orderClause}`;

      // === Wrap for filtering if needed ===
      let finalQuery = query;
      if (only_available_slots === 'true') {
        finalQuery = `SELECT * FROM (${query}) AS filtered_venues WHERE has_capacity = 1`;
      }

      // === Count Query (before LIMIT) ===
      const countQuery = `SELECT COUNT(*) as total_count FROM (${finalQuery}) AS count_sub`;
      const [totalCountResult] = await sequelize.query(countQuery, {
        replacements,
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });

      const totalItems = totalCountResult.total_count;
      const totalPages = Math.ceil(totalItems / validatedLimit);

      // === Add LIMIT & OFFSET at the very end ===
      finalQuery += ` LIMIT :limit OFFSET :offset`;

      // === Execute Main Query ===
      const venues = await sequelize.query(finalQuery, {
        replacements,
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });

      // === Fetch Sports & Districts ===
      const sportsQuery = `
      SELECT DISTINCT 
        vf.sport_id AS id,
        vf.sport_name AS name
      FROM vmsb_master_slots msl
      INNER JOIN ref_sports_name vf ON vf.sport_id = msl.sport_id 
      WHERE msl.slot_status = 1
      ORDER BY vf.sport_name
    `;
      const sportsList = await sequelize.query(sportsQuery, {
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });

      const districtQuery = `
            SELECT DISTINCT 
              vf.id AS id,
              vf.cluster_name AS name
            FROM vmsb_master_slots msl
            INNER JOIN vms_clusters vf ON vf.id = msl.cluster_id
            WHERE msl.slot_status = 1
            ORDER BY vf.cluster_name
          `;
      const districtList = await sequelize.query(districtQuery, {
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });
      if (!venues.length && totalItems === 0) {
        return res.status(200).json({
          totalItems: 0,
          totalPages: 0,
          currentPage: validatedPage,
          itemsPerPage: validatedLimit,
          data: [],
          sports_list: sportsList,
          district_list: districtList
        });
      }

      // === Extract facility IDs ===
      const facilityIds = new Set();
      venues.forEach(venue => {
        (venue.slots || []).forEach(slot => {
          if (slot.facility_id) facilityIds.add(slot.facility_id);
        });
      });

      // === Fetch Facilities ===
      let facilities = [];
      if (facilityIds.size > 0) {
        facilities = await sequelize.query(
          `
          SELECT 
            f.*,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', z.id,
                'name', z.zone_name,
                'code', z.zone_code
              )
            ) AS zones,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', s.sport_id,
                'name', s.sport_name
              )
            ) AS sport_object
          FROM vms_facilities f
          LEFT JOIN ref_sports_name s ON s.sport_id = f.facility_type
          LEFT JOIN vms_zones z ON f.id = z.facility_id
          WHERE f.id IN (:facilityIds)
            AND f.facility_status = 1
            AND (z.zone_status = 1 OR z.id IS NULL)
          GROUP BY f.id
          `,
          {
            replacements: { facilityIds: Array.from(facilityIds) },
            type: Sequelize.QueryTypes.SELECT,
            logging: false
          }
        );
      }

      // === Process Venues ===
      venues.forEach(venue => {
        venue.facilities_amenities = [];
        venue.zones = [];
        venue.sport_zone = [];
        venue.sport_objects = [];

        const venueFacilityIds = (venue.slots || [])
          .map(slot => slot.facility_id)
          .filter(Boolean);

        const venueFacilities = facilities.filter(f => venueFacilityIds.includes(f.id));
        const sportObjectSet = new Set();

        venueFacilities.forEach(f => {
          if (Array.isArray(f.zones)) {
            venue.zones.push(...f.zones);
          }

          if (f.facility_type && Array.isArray(f.zones)) {
            venue.sport_zone.push({
              sport_id: f.facility_type,
              zones: f.zones
            });
          }

          if (Array.isArray(f.facility_amenities)) {
            f.facility_amenities.forEach(amenity => {
              if (!venue.facilities_amenities.includes(amenity)) {
                venue.facilities_amenities.push(amenity);
              }
            });
          }

          if (Array.isArray(f.sport_object)) {
            f.sport_object.forEach(sport => {
              if (sport?.id && !sportObjectSet.has(sport.id)) {
                venue.sport_objects.push(sport);
                sportObjectSet.add(sport.id);
              }
            });
          }
        });
      });

      // === Send Response ===
      res.status(200).json({
        totalItems,
        totalPages,
        currentPage: validatedPage,
        itemsPerPage: validatedLimit,
        sports_list: sportsList,
        district_list: districtList,
        data: venues.map(v => {
          const { total_count, ...venueData } = v;
          return venueData;
        })
      });

    } catch (err) {
      console.error('Error in getVenues:', err);
      return next(err);
    }
  }
  static async getVenuesInfra(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        slot_date,
        sport_id,
        facility_id,
        cluster_id,
        search_venue,
        only_available_slots,
        sort_by
      } = req.query;

      // Input validation
      const validatedPage = Math.max(1, parseInt(page) || 1);
      const validatedLimit = Math.min(50, Math.max(1, parseInt(limit) || 10));
      const offset = (validatedPage - 1) * validatedLimit;

      const isValidDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
      if (slot_date && !isValidDate(slot_date)) {
        return res.status(400).json({ error: 'Invalid slot_date format. Expected YYYY-MM-DD' });
      }

      // Build conditions
      const conditions = [
        'v.venue_status = 1'
      ];

      if (search_venue) {
        conditions.push('(v.venue_name LIKE :searchQuery OR v.venue_address LIKE :searchQuery)');
      }

      const slotConditions = [
        '1 = 1'
      ];
      slotConditions.push('s.slot_status = 1');
      if (slot_date) {
        slotConditions.push('s.slot_from_date = :slot_date');
      }
      let sportConditions = ''
      if (sport_id) {
        sportConditions = 'AND f.facility_type = :sport_id';
      }
      if (facility_id) {
        slotConditions.push('s.facility_id = :facility_id');
      }
      if (cluster_id) {
        conditions.push('v.cluster_id = :cluster_id');
      }

    //  slotConditions.push(`STR_TO_DATE(CONCAT(s.slot_from_date, ' ', s.slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')`)

      const replacements = {
        ...(slot_date && { slot_date }),
        ...(sport_id && { sport_id }),
        ...(facility_id && { facility_id }),
        ...(cluster_id && { cluster_id }),
        ...(search_venue && { searchQuery: `%${search_venue}%` }),
        limit: validatedLimit,
        offset
      };

      let query = `
        WITH slots_data AS (
          SELECT 
            s.venue_id,
            JSON_ARRAYAGG(
				      JSON_OBJECT(
                'id', s.id,
                'facility_id', s.facility_id,
                'slot_capacity', s.slot_capacity
              )
            ) AS slots,
			      -- Check if at least one slot has capacity > 0
			      CASE 
			      	WHEN SUM(CASE WHEN s.slot_capacity > 0 THEN 1 ELSE 0 END) > 0 
			      	THEN 1 
			      	ELSE 0 
			      END AS has_capacity
          FROM vmsb_master_slots s
          INNER JOIN vms_facilities f ON f.id = s.facility_id AND f.facility_status = 1
          WHERE ${slotConditions.join(' AND ')}
          GROUP BY s.venue_id
        )
        SELECT 
          v.*,
          COALESCE(sd.slots, JSON_ARRAY()) as slots,
          COALESCE(sd.has_capacity, 0) AS has_capacity
        FROM vms_venues v
        INNER JOIN vms_facilities f ON f.venue_id = v.id AND f.facility_status = 1 ${sportConditions}
        ${ slot_date ? "INNER JOIN slots_data sd ON sd.venue_id = v.id" : "LEFT JOIN slots_data sd ON sd.venue_id = v.id" }
        WHERE ${conditions.join(' AND ')}
      `;

      if (only_available_slots === 'true') {
        query += ` AND sd.slots IS NOT NULL`;
      }

      query += ` GROUP BY v.id`;

      const countQuery = `SELECT COUNT(*) as total_count FROM (${query}) as subquery`;

      const [totalCountResult] = await sequelize.query(countQuery, {
        replacements,
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });

      const totalItems = totalCountResult.total_count;
      const totalPages = Math.ceil(totalItems / validatedLimit);

      // Modify ORDER BY based on sort_by parameter
      query += sort_by ? ` ORDER BY v.created_at DESC` : ` ORDER BY v.created_at ASC`;
      query += ` LIMIT :limit OFFSET :offset`;

      const venues = await sequelize.query(query, {
        replacements,
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });


      const sportsQuery = `
           SELECT DISTINCT 
              vf.sport_id AS id,
              vf.sport_name AS name
          FROM vmsb_master_slots msl
              INNER JOIN ref_sports_name vf ON vf.sport_id = msl.sport_id 
          WHERE msl.slot_status = 1
          ORDER BY vf.sport_name
      `;
      const sportsList = await sequelize.query(sportsQuery, {
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });
       const districtQuery = `
             SELECT DISTINCT 
              vf.id AS id,
              vf.cluster_name AS name
          FROM vmsb_master_slots msl
              INNER JOIN vms_clusters vf ON vf.id = msl.cluster_id
          WHERE msl.slot_status = 1
          ORDER BY vf.cluster_name
      `;
      const districtList = await sequelize.query(districtQuery, {
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });
      if (!venues.length && totalItems === 0) {
        return res.status(200).json({
          totalItems: 0,
          totalPages: 0,
          currentPage: validatedPage,
          itemsPerPage: validatedLimit,
          data: [],
          sports_list: sportsList,
          district_list: districtList
        });
      }

      // Extract facility IDs from all venues
      const facilityIds = [];
      venues.forEach(venue => {
        venue.slots = venue.slots || [];
        venue.slots.forEach(slot => {
          if (slot.facility_id && !facilityIds.includes(slot.facility_id)) {
            facilityIds.push(slot.facility_id);
          }
        });
      })

      // Fetch facilities if we have any
      let facilities = [];
      if (facilityIds.length > 0) {
        facilities = await sequelize.query(
          `
          SELECT 
            f.*,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', z.id,
                'name', z.zone_name,
                'code', z.zone_code
              )
            ) AS zones,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', s.sport_id,
                'name', s.sport_name
              )
            ) AS sport_object
          FROM vms_facilities f
          LEFT JOIN ref_sports_name s ON s.sport_id = f.facility_type
          LEFT JOIN vms_zones z
            ON f.id = z.facility_id
          WHERE f.id IN (:facilityIds)
            AND f.facility_status = 1
            AND (z.zone_status = 1 OR z.id IS NULL)
          GROUP BY f.id
          `,
          {
            replacements: { facilityIds },
            type: Sequelize.QueryTypes.SELECT,
            logging: false
          }
        );
      }

      // Process each venue
      venues.forEach(venue => {
        venue.facilities_amenities = [];
        venue.zones = [];
        venue.sport_zone = [];
        venue.sport_objects = [];

        let venueFacilityIds = venue.slots.map(slot => slot.facility_id).filter(Boolean);
        let venueFacilities = facilities.filter(f => venueFacilityIds.includes(f.id));

        let sportObjectSet = new Set();
        venueFacilities.forEach(f => {
          if (f.zones && Array.isArray(f.zones)) {
            venue.zones = venue.zones.concat(f.zones);
          }

          if (f.facility_type && f.zones && Array.isArray(f.zones)) {
            venue.sport_zone.push({
              sport_id: f.facility_type,
              zones: f.zones
            });
          }

          if (f.facility_amenities && Array.isArray(f.facility_amenities)) {
            f.facility_amenities.forEach(amenity => {
              if (!venue.facilities_amenities.includes(amenity)) {
                venue.facilities_amenities.push(amenity);
              }
            });
          }

          if (f.sport_object && Array.isArray(f.sport_object)) {
            f.sport_object.forEach(sport => {
              if (sport && sport.id && !sportObjectSet.has(sport.id)) {
                venue.sport_objects.push(sport);
                sportObjectSet.add(sport.id);
              }
            });
          }
        });
      });

      res.status(200).json({
        totalItems,
        totalPages,
        currentPage: validatedPage,
        itemsPerPage: validatedLimit,
        sports_list: sportsList,
        district_list: districtList,
        data: venues.map(v => {
          const { total_count, ...venueData } = v;
          return venueData;
        }),
      });

    } catch (err) {
      console.error(err);
      return next(err);
    }
  }

  static async getVenue(req, res, next) {
    try {
      const { id } = req.params;
      const {
        slot_date,
        sport_id,
        facility_id
      } = req.query;
      
      const replacements = {
        venueId: id,
        slot_date,
        sport_id,
        facility_id
      };
  
      const isValidDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
      if (slot_date && !isValidDate(slot_date)) {
        return res.status(400).json({ error: 'Invalid slot_date format. Expected YYYY-MM-DD' });
      }
  
      // Fetch venue with slots
      let slotDateCondition = slot_date
        ? `AND DATE(:slot_date) BETWEEN s.slot_from_date AND s.slot_to_date`
        : "";

      slotDateCondition += ` AND s.slot_capacity > 0`;

      let sportCondition = "";
      if (sport_id) {
        sportCondition = ` AND s.sport_id = :sport_id`;
      }
      
      let facilityCondition = '';
      if (facility_id) {
        facilityCondition = ` AND s.facility_id = :facility_id`;
      }
      
      // slotDateCondition += ` AND STR_TO_DATE(CONCAT(s.slot_from_date, ' ', s.slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')`;
  
      // Fetch venue with slots
      let [venue] = await sequelize.query(`
        SELECT 
          v.*,
          COALESCE(sl.slots, JSON_ARRAY()) AS slots
        FROM vms_venues v
        LEFT JOIN (
          SELECT
            s.venue_id,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', s.id,
                'slot_from_date', s.slot_from_date,
                'slot_to_date', s.slot_to_date,
                'slot_from_time', s.slot_from_time,
                'slot_to_time', s.slot_to_time,
                'slot_duration_time', s.slot_duration_time,
                'slot_duration_time_type', s.slot_duration_time_type,
                'slot_status', s.slot_status,
                'total_slot', s.slot_capacity,
                'cluster_id', s.cluster_id,
                'sport_id', s.sport_id,
                'facility_id', s.facility_id
              )
            ) AS slots
          FROM vmsb_slots s
          WHERE s.venue_id = :venueId
          AND s.slot_status = 1
          ${slotDateCondition}
          ${sportCondition}
          ${facilityCondition}
          GROUP BY s.venue_id
        ) AS sl ON sl.venue_id = v.id
        WHERE v.id = :venueId AND v.venue_status = 1
      `, {
        replacements,
        type: Sequelize.QueryTypes.SELECT,
        logging: false
      });
  
      if (!venue) {
        return res.status(404).json({ success:false, message: 'Venue not found' });
      }
  
      // Parse slots JSON if needed
      venue.slots = venue.slots || [];
  
      // Extract unique facilityIds from slots
      const facilityIds = [];
      venue.slots.forEach(slot => {
        if (slot.facility_id && !facilityIds.includes(slot.facility_id)) {
          facilityIds.push(slot.facility_id);
        }
      });
  
      // Initialize empty arrays
      venue.facilities = [];
      venue.facilities_amenities = [];
      venue.zones = [];
      venue.sport_zone = [];
      venue.sport_objects = [];
     
      // Only fetch facilities if we have facility IDs
      if (facilityIds.length > 0) {
        const facilities = await sequelize.query(
          `
          SELECT 
            f.*,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', z.id,
                'name', z.zone_name,
                'code', z.zone_code
              )
            ) AS zones,
            JSON_ARRAYAGG(
              JSON_OBJECT(
                'id', s.sport_id,
                'name', s.sport_name
              )
            ) AS sport_object
          FROM vms_facilities f
          LEFT JOIN ref_sports_name s ON s.sport_id = f.facility_type
          LEFT JOIN vms_zones z
            ON f.id = z.facility_id
          WHERE f.id IN (:facilityIds)
            AND f.facility_status = 1
            AND (z.zone_status = 1 OR z.id IS NULL)
          GROUP BY f.id
          `,
          {
            replacements: { facilityIds },
            type: Sequelize.QueryTypes.SELECT,
            logging: false
          }
        );
  
        // Process facilities and add them to venue
        venue.facilities = facilities;

        // const facility_ids = facilities.map((f) => f.id);

        // let assigned_subscription_plans;

        // if (Array.isArray(facility_ids) && facility_ids.length > 0) {
        //   assigned_subscription_plans = await sequelize.query(
        //     `SELECT id, name, duration_months, price FROM vmsb_subscription_plans WHERE facility_id IN (:facility_ids)`,
        //     {
        //       replacements: { facility_ids },
        //       type: Sequelize.QueryTypes.SELECT,
        //       logging: false,
        //     }
        //   );
        // }

        // venue.subscription_plans = assigned_subscription_plans || [];

        let sportObjectSet = new Set();
        // Process zones and amenities
        if (venue.facilities && Array.isArray(venue.facilities)) {
          venue.facilities.forEach(f => {
            if (f.zones && Array.isArray(f.zones)) {
              venue.zones = venue.zones.concat(f.zones);
            }
            
            if (f.facility_type) { 
              venue.sport_zone.push( {sport_id : f.facility_type,zones : f.zones})
            }
            
            if (f.facility_amenities && Array.isArray(f.facility_amenities)) {
              f.facility_amenities.forEach(amenity => {
                if (!venue.facilities_amenities.includes(amenity)) {
                  venue.facilities_amenities.push(amenity);
                }
              });
            }
            if (f.sport_object && Array.isArray(f.sport_object)) {
              f.sport_object.forEach(sport => {
                const key = sport.id + '-' + sport.name;
                if (!sportObjectSet.has(key)) {
                  venue.sport_objects.push(sport);
                  sportObjectSet.add(key);
                }
              });
            }
          });
          // pick the keys from the facility
          const allowedProperties = ['id', 'facility_name', 'facility_type', 'facility_code'];
          venue.facilities = venue.facilities.map(facility => 
            Object.fromEntries(
              Object.entries(facility)
                .filter(([key]) => allowedProperties.includes(key))
            )
          );
        }
      }
  
      res.status(200).json({
        data: venue,
        success: true,
        msg: "Venue Fetched Successfully"
      });
  
    } catch (err) {
      return next(err);
    }
  }
  static async getSlots(req, res, next) {
    try {
      let { venue_id, facility_id, zone_id, sport_id, slot_date } = req.query;

      if (!facility_id) facility_id = sport_id;

      const userId = req?.user?.id;

      const available_slots = await sequelize.query(
        `SELECT 
          vs.id,
          vs.slot_from_time,
          vs.slot_to_time,
          vs.start_time,
          vs.end_time,
          vs.slot_capacity
      FROM vmsb_slots vs 
      WHERE 
          vs.facility_id = :facility_id
          AND vs.zone_id = :zone_id
          AND vs.venue_id = :venue_id
          AND vs.slot_capacity > 0
          AND vs.slot_status = 1
          ${userId ? `
          AND vs.id NOT IN (
              SELECT bd.slot_id
              FROM vmsb_booking_details bd
              LEFT JOIN vmsb_subscription_plans sp ON sp.id = bd.subscription_plan
              LEFT JOIN vmsb_orders o 
                    ON o.booking_id = bd.id   
                   AND o.status = 'CHARGED'
              WHERE
                bd.user_id = ${userId} AND
                bd.is_status = 1
                -- Subscription booking active for the given date
                AND bd.booking_status = 'Completed'
                AND :slot_date BETWEEN DATE(bd.booking_time) 
                AND DATE_ADD(DATE(bd.booking_time), INTERVAL sp.duration_months MONTH)
              
          )` : ''}
      `,
        {
          replacements: {
            venue_id,
            facility_id,
            zone_id,
            userId,
            slot_date,
          },
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      return res.status(200).json({
        success: true,
        message: "Slots fetched successfully",
        data: available_slots,
      });

    } catch (e) {
      return next(e);
    }
  }
   static async getvenueZones(req, res, next) {
    try {
      let { venue_id, facility_id } = req.query;

      const available_slots = await sequelize.query(
        `SELECT
          -- vsp.*
          vz.id,vz.zone_code,vz.zone_name,vz.zone_capacity 
        FROM vms_zones vz
        INNER join vmsb_subscription_plans vsp on vsp.zone_id = vz.id
        WHERE vsp.venue_id = :venue_id
          AND vsp.facility_id = :facility_id
        GROUP BY vz.id`,
        {
          replacements: { venue_id, facility_id },
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      return res.status(200).json({
        success: true,
        message: "zones fetched successfully",
        data: available_slots,
      });
    } catch (e) {
      return next(e);
    }
  }

    static async getvenuSubscrption(req, res, next) {
    try {
      let { venue_id, facility_id, zone_id } = req.query;

      const available_slots = await sequelize.query(
        `SELECT
          vsp.id,vsp.name,vsp.duration_months,vsp.price,vsp.facility_id,vsp.zone_id
        FROM vmsb_subscription_plans vsp 
        WHERE vsp.venue_id = :venue_id
          AND vsp.facility_id = :facility_id
          AND vsp.zone_id = :zone_id
        GROUP by duration_months
        ORDER BY vsp.duration_months`,
        {
          replacements: {
            venue_id,
            facility_id,
            zone_id
          },
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      return res.status(200).json({
        success: true,
        message: "subscription plan fetched successfully",
        data: available_slots,
      });
    } catch (e) {
      return next(e);
    }
  }

  static async getPendingCount(req, res, next) {
    try {
      const { slot_id } = req.query;

      // Get slot details and booking count in a single query
      const [slotData] = await sequelize.query(
        `SELECT 
          s.venue_id,
          s.id as slot_id,
          s.slot_capacity as total_capacity,
          COUNT(bd.id) as booked,
          GREATEST(0, s.total_slot - COUNT(bd.id)) as remaining
        FROM vmsb_slots s
        LEFT JOIN vmsb_booking_details bd ON bd.slot_id = s.id 
          AND bd.is_status = 1 
          AND bd.booking_status IN ('Completed')
        WHERE s.id = :slot_id
        GROUP BY s.id, s.total_slot`,
        {
          replacements: { slot_id },
          type: Sequelize.QueryTypes.SELECT,
          logging: false
        }
      );

      if (!slotData) {
        return res.status(400).json({
          success: false,
          message: "Slot not found"
        });
      }

      return res.status(200).json({ success: true, ...slotData });
    } catch (err) {
      return next(err);
    }
  }

  static async getSubscriptionsByFacilityId(req, res, next) {
    try {
      const user = req.user;
      const { venue_id, facility_id, cluster_id, zone_id } = req.query;

      if (!facility_id) return res.status(400).json({ success: false, message: "facility_id is required" });
      if (!venue_id) return res.status(400).json({ success: false, error: "venue_id is required!" });
      if (!cluster_id) return res.status(400).json({ success: false, error: "cluster_id id is required" });

      const replacements = { facility_id: facility_id, cluster_id: cluster_id, venue_id: venue_id};

      let whereClause = ["facility_id = :facility_id", "cluster_id = :cluster_id", "venue_id = :venue_id"]

      if(zone_id){
        whereClause.push("zone_id = :zone_id")
        replacements.zone_id = zone_id
      }

      whereClause = whereClause.join(" AND ")

      const subscriptions_plans = await sequelize.query(
        `SELECT id, name, duration_months, price,zone_id FROM vmsb_subscription_plans WHERE zone_id IS NOT NULL AND ${whereClause}`,
        {
          replacements,
          type: Sequelize.QueryTypes.SELECT,
          logging: false
        }
      );

      let [sport] = await sequelize.query(
        `select * from vms_facilities where id = :id limit 1`,
        {
          replacements: { id: facility_id },
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );
      if (user?.id) {
        const [individualProfile] = await sequelize.query(
          `select dob from indivisul_profiles where user_id = :id`,
          {
            replacements: { id: user.id },
            type: Sequelize.QueryTypes.SELECT,
          }
        );

        if(individualProfile && !individualProfile?.dob){
          subscriptions_plans.push({
            warning:
              "Please update the user's Date of Birth.",
          });
        }

        if (individualProfile && individualProfile?.dob) {
          const response = checkAgeLimit(individualProfile?.dob, sport?.facility_name)
          if(response.restricted) return res.send(response)
        }
      }

      return res.status(200).json({
        success: true,
        message: "Subscriptions fetched successfully",
        data: subscriptions_plans,
      });
    } catch (err) {
      // console.log('err?.message: ', err?.message);
      return next(err);
    }
  }
  static async getSubscriptionsByFacilityIdForAdminMasterSlot(req, res, next) {
    try {
      const { venue_id, facility_id, cluster_id, zone_id } = req.query;

      if (!facility_id) return res.status(400).json({ success: false, message: "facility_id is required" });
      if (!venue_id) return res.status(400).json({ success: false, error: "venue_id is required!" });
      if (!cluster_id) return res.status(400).json({ success: false, error: "cluster_id is required!" });

      const replacements = { facility_id, cluster_id, venue_id };

      let whereClause = [
        "vsp.facility_id = :facility_id",
        "vsp.cluster_id = :cluster_id",
        "vsp.venue_id = :venue_id",
        "vsp.zone_id IS NOT NULL"
      ];

      if (zone_id) {
        whereClause.push("vsp.zone_id = :zone_id");
        replacements.zone_id = zone_id;
      }

      const subscriptions_plans = await sequelize.query(
        `
        SELECT
          z.id AS zone_id,
          z.zone_name,
          z.zone_code,
          JSON_ARRAYAGG(
            JSON_OBJECT(
              'id', vsp.id,
              'name', vsp.name,
              'duration_months', vsp.duration_months,
              'price', vsp.price
            )
          ) AS plans
        FROM vmsb_subscription_plans vsp
        LEFT JOIN vms_zones z ON z.id = vsp.zone_id
        WHERE ${whereClause.join(" AND ")}
        GROUP BY z.id, z.zone_name, z.zone_code
      `,
        {
          replacements,
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );


      return res.status(200).json({
        success: true,
        message: "Subscriptions fetched successfully",
        data: subscriptions_plans,
      });
    } catch (err) {
      // console.log('err?.message: ', err?.message);
      return next(err);
    }
  }
}