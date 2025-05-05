
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';
import { generateToken, verifyToken,checkApiKey } from './authController.js';
import { token } from 'morgan';
import Sequelize from 'sequelize';
import sequelize from "../config/database.js";
import i18next from '../../i18n.js';
import vmsbSlots from '../models/Slots/vmsbSlots.js';
import slotsSchema from '../validations/slotsvalidations/slotsvalidations.js';
import baseController from './baseController.js'
import PaginationService from './paginationService.js';
import { getHourlyIntervals,convertTo24Hr } from '../utils/commonUtils.js';
import vmsbMasterSlots from '../models/Slots/vmsbMasterSlots.js';
import editslotsSchema from '../validations/slotsvalidations/editslotsvalidations.js';
import  {generateTimeSlots}  from "../utils/timeUtils.js";
import SubscriptionPlan from '../models/Subscriptions/subscription.plans.js';
import { Op } from 'sequelize' 
import { ExistingObjectReplicationStatus } from '@aws-sdk/client-s3';




export default class SlotsController extends baseController {

// dotenv.config();


/***
 * 
 *  title : Add slots 
 *  description : it is used to add the subscription  data 
 */



// static async addSlots (req,res)  {
   
//     try {

//         // const {error} = slotsSchema.validate(req.body);
//         // if(error){
//         //     return res.status(400).json({ error: error.details[0].message });
//         // }

//         console.log("req")
//         console.log(req.body)

//         const cluster_id = req.body.cluster_id;
//         const venue_id = req.body.venue_id;
//         const facility_id = req.body.facility_id;
//         const zone_id = req.body.zone_id;
//         const sport_id = req.body.sport_id;

//         const slot_from_date = req.body.slot_from_date ;
//         const slot_to_date = req.body.slot_to_date;

//         const startTime = req.body.start_time ;
//         const endTimeEnd = req.body.end_time;
//         // const endTime = req.body.end_time;

//         const start1 = new Date(`1970-01-01T${convertTo24Hr(startTime)}:00`);
//         const end1 = new Date(`1970-01-01T${convertTo24Hr(endTimeEnd)}:00`);
//         const result = [];
        
//         const start_date_new = req.body.slot_from_date ;
//         const end_date_new = req.body.slot_to_date;

//         const startDatevalue = new Date(slot_from_date);
//         const endDatevalue = new Date(slot_to_date);
//         const datesvalues = [];

//         for (let dt = new Date(startDatevalue); dt <= endDatevalue; dt.setDate(dt.getDate() + 1)) {
//             datesvalues.push(new Date(dt).toISOString().split('T')[0]); // format as YYYY-MM-DD
//         }

//         console.log("datesvalues")
//         console.log(datesvalues);

    
//         if( start1 >= end1){
//             return res.status(404).json({message : i18next.t('slotisnotvalid')} )
//         }

//         const getHoursInertvaldata = await getHourlyIntervals(startTime,endTimeEnd);

//         // console.log("test")
//         // console.log(getHoursInertvaldata)

//         // Split into two arrays with 1-hour intervals
//         const firstArray = getHoursInertvaldata.resultstart;
//         const secondArray = getHoursInertvaldata.resultend

//         // cluster id
//         // venue id 
//         // facility id
//         // zone id
        
//         if(Array.isArray(zone_id) && zone_id.length === 0){ return res.status(404).json({message : i18next.t('zonedataAllreadyExits')})}


//         let checkData = ""
        
//         for (let l = 0; l < zone_id.length; l++) {
//             let z_id = zone_id[l];  // get the current zone ID

//             const checkData = await vmsbSlots.findAll({
//                 where: {
//                     cluster_id: cluster_id,
//                     venue_id: venue_id,
//                     facility_id: facility_id,
//                     zone_id: z_id,
//                     // slot_from_date: slot_from_date,
//                     // slot_to_date: slot_to_date,
//                     // slot_from_time: startTime,
//                     // slot_to_time: endTimeEnd,
//                     start_time: startTime,
//                     end_time: endTimeEnd,
//                     start_date: start_date_new,
//                     end_date: end_date_new,
//                     slot_status:true

//                 }
//             });
//             console.log("save data")
//                 console.log(checkData);

//             if(Array.isArray(checkData) && checkData.length !== 0){ return res.status(404).json({message : i18next.t('dataAllreadyExits')})}

//             // Optional: Do something with checkData here
//         }

        
//         let vmsbSlotsv = [];
//         let z_id_v;
//         let slotmasterid;

//         if (Array.isArray(checkData) && checkData.length !== 0) {
//             // Assuming checkData is an array of objects and slot_master_id exists in the first object
//             const slotsmasterList = await vmsbMasterSlots.findAll({
//                 where: {
//                     id: checkData[0].slot_master_id
//                 }
//             });

//             // Assuming only one slotmaster is expected
//             if (slotsmasterList.length > 0) {
//                 slotmasterid = slotsmasterList[0].id;
//             } else {
//                 return res.status(404).json({ message: i18next.t('dataNotFound') });
//             }

//             // Uncomment and use this if needed:
//             // if (Array.isArray(checkDataM) && checkDataM.length == 0) {
//             //     return res.status(404).json({ message: i18next.t('dataAllreadyExits') });
//             // }
            
//         } else {
//             const newSlotsmaster = await vmsbMasterSlots.create(req.body);
//             slotmasterid = newSlotsmaster.id;
//             console.log("slotsmaster");
//             console.log(newSlotsmaster.toJSON());
//         }

//         for(let ka = 0; ka < datesvalues.length; ka++){
//             let fromdat = datesvalues[ka];
//             // console.log(fromdat)
//             for (let k = 0; k < zone_id.length; k++) {
//                  z_id_v = zone_id[k];  // get the current zone ID
//                 for(let i=0;i<firstArray.length;i++){
                    
//                     req.body.slot_from_time = firstArray[i];
//                     req.body.slot_to_time = secondArray[i];
//                     req.body.slot_from_date = fromdat;
//                     req.body.slot_to_date = fromdat;
//                     req.body.zone_id = z_id_v;
//                     req.body.start_date = start_date_new;
//                     req.body.end_date = end_date_new;
//                     req.body.start_time = req.body.start_time;
//                     req.body.end_time = req.body.end_time;
//                     req.body.slot_master_id = slotmasterid;

//                     const  slots = await vmsbSlots.create(req.body);
//                     vmsbSlotsv.push(slots);
//                 }
//                 z_id_v = "";
                
//             }
//             fromdat = "";
//         }
        

//         console.log("vmsbSlotsvasdf")
//         console.log(vmsbSlotsv)

//         if(!vmsbSlotsv){ return res.status(404).json({message : i18next.t('slotsnotfound')})}
//         res.status(200).json({ message:  i18next.t('successmsgdata'),data: vmsbSlotsv});

//     } catch (error){
//         res.status(500).json({ error:error.message});
//     }
// }

static async addSlots(req, res) {
  const trx = await sequelize.transaction();
  try {
    const {
      cluster_id,
      venue_id,
      facility_id,
      sport_id,
      subscription_plans,
      slot_duration_time,
      start_time,
      end_time,
      total_capacity,
      requested_slots,
    } = req.body;

    // Normalize zone_id -> array of numbers
    let zone_id = req.body.zone_id;
    if (!Array.isArray(zone_id)) {
      zone_id = [zone_id];
    }
    zone_id = zone_id
      .map((z) => {
        const n = Number(z);
        return Number.isNaN(n) ? null : n;
      })
      .filter((z) => z !== null);

    const slot_capacity = total_capacity || 0;

    // -----------------------------
    // 1. CHECK EXISTING MASTER SLOTS
    // -----------------------------
    const existMasterSlots = await vmsbMasterSlots.count({
      where: {
        [Sequelize.Op.and]: [
          Sequelize.literal(`
            STR_TO_DATE(start_time, '%r') < STR_TO_DATE(:endTime, '%r')
          `),
          Sequelize.literal(`
            STR_TO_DATE(end_time, '%r') > STR_TO_DATE(:startTime, '%r')
          `),
        ],
        cluster_id,
        venue_id,
        facility_id,
        zone_id: { [Sequelize.Op.in]: zone_id },
      },
      replacements: {
        startTime: start_time,
        endTime: end_time,
      },
      transaction: trx,
      logging: false,
    });

    if (existMasterSlots > 0) {
      await trx.rollback();
      return res.status(400).json({ error: "Slots already exist!" });
    }

    // -----------------------------
    // 2. CREATE MASTER SLOTS
    // -----------------------------
    const masterPayload = {
      sport_id,
      cluster_id,
      venue_id,
      facility_id,
      total_slot: requested_slots.length,
      slot_duration_time,
      start_time,
      end_time,
      slot_capacity,
      admin_slot_capacity: slot_capacity,
    };

    const masterSlotsToInsert = zone_id.map((z) => ({
      ...masterPayload,
      zone_id: z,
    }));

    const createdMasterSlots = await vmsbMasterSlots.bulkCreate(
      masterSlotsToInsert,
      {
        transaction: trx,
        ignoreDuplicates: true,
        raw: true,
      }
    );

    // -----------------------------
    // 3. CREATE CHILD SLOTS
    // -----------------------------
    const slotWithMasterIds = [];

    for (const slot of requested_slots) {
      for (const masterSlot of createdMasterSlots) {
        slotWithMasterIds.push({
          ...masterPayload,
          zone_id: Number(masterSlot.zone_id),
          slot_capacity,
          slot_from_time: slot.start,
          slot_to_time: slot.end,
          slot_master_id: masterSlot.id,
          is_status: 1,
        });
      }
    }

    const createdSlots = await vmsbSlots.bulkCreate(slotWithMasterIds, {
      transaction: trx,
      ignoreDuplicates: true,
    });

    // -----------------------------
    // 4. HANDLE SUBSCRIPTION PLANS (AUTO EXCLUDE LOGIC)
    // -----------------------------
    if (subscription_plans && Array.isArray(subscription_plans) && subscription_plans.length > 0) {
      // normalize monthIds
      const monthIds = subscription_plans
        .map((p) => Number(p.month_id))
        .filter((m) => !Number.isNaN(m));

      if (monthIds.length > 0 && zone_id.length > 0) {
        // Fetch existing subscription rows for ALL month_ids & ALL zone_ids
        const existing = await SubscriptionPlan.findAll({
          where: {
            cluster_id,
            venue_id,
            facility_id,
            duration_months: monthIds,
            zone_id: zone_id,
          },
          attributes: ["duration_months", "zone_id"],
          transaction: trx,
          raw: true,
        });

        // Build map: { duration_months: Set(zone_id_numbers) }
        const existMap = {};
        for (const row of existing) {
          const dur = Number(row.duration_months);
          const zid = Number(row.zone_id);
          if (Number.isNaN(dur) || Number.isNaN(zid)) continue;
          if (!existMap[dur]) existMap[dur] = new Set();
          existMap[dur].add(zid);
        }

        const plansToCreate = [];

        // Build required plans without using `for (const plan of subscription_plans)` loop
        subscription_plans
          .map((p) => ({
            month_id: Number(p.month_id),
            price: p.price,
            // existingZones as number array
            existingZones: existMap[Number(p.month_id)]
              ? Array.from(existMap[Number(p.month_id)])
              : [],
            is_already_exist: !!p.is_already_exist,
          }))
          .forEach((p) => {
            if (Number.isNaN(p.month_id)) return;

            // If frontend said plan is already exist (true), we still create for zones that don't exist
            // zonesToCreate = zone_id - existingZones
            const zonesToCreate = zone_id.filter((z) => !p.existingZones.includes(z));

            zonesToCreate.forEach((z) => {
              plansToCreate.push({
                name: `${p.month_id} Month Subscription`,
                duration_months: p.month_id,
                price: p.price,
                facility_id,
                venue_id,
                cluster_id,
                zone_id: z,
              });
            });
          });

        if (plansToCreate.length > 0) {
          await SubscriptionPlan.bulkCreate(plansToCreate, {
            transaction: trx,
            ignoreDuplicates: true,
          });
          console.log(
            `Created ${plansToCreate.length} new subscription plans (auto excluded existing zones)`
          );
        }
      }
    }

    // -----------------------------
    // 5. COMMIT
    // -----------------------------
    await trx.commit();

    return res.status(200).json({
      message: i18next.t("successmsgdata"),
      data: createdSlots,
    });
  } catch (error) {
    await trx.rollback();
    console.log("addSlots error:", error);
    return res.status(500).json({ error: error.message });
  }
}

  /***
   *
   *  title : Edit slots by Id
   *  description : it is used to add the subscription  data
   */

  static async editSlotsold(req, res) {
    try {
      const { error } = editslotsSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }
      const { id } = req.params;
      const slotsSchemacheck = await vmsbSlots.findByPk(id);
      if (!slotsSchemacheck) {
        return res.send({
          status: false,
          data: null,
          error: null,
          message: "Slot not found",
        });
      }
      const SlotsData = await slotsSchemacheck.update(req.body);
      // console.log('User saved:', SlotsData.toJSON());

      if (!SlotsData) {
        return res.status(404).json({ message: i18next.t("slotsnotfound") });
      }
      res.status(200).json({
        message: i18next.t("successmsgdataUpdate"),
        data: SlotsData.toJSON(),
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
}


/***
 * 
 *  title : update the  slots by Id
 *  description : it is used to get the data by ID
 */

static async  getSlotsByIdNew(req, res)  {
    try {
        const {id} = req.params;
        const subscriptionDataById = await vmsbSlots.findOne({ where: {id}});

        if(!subscriptionDataById){ return res.status(404).json({message : i18next.t('Slotscheckapimsgnotfoundstatus') })}

        res.status(200).json({ message: i18next.t('checkapimsgstatus') , data :subscriptionDataById});

    } catch (error){

        res.status(500).json({ error:error.message});

    }
};
  static async updateSlotStatus(req, res, next) {
    const trx = await sequelize.transaction();
    try {
      const { slotIds, slot_status, slot_category } = req.body;

      if (!slotIds || slot_status === undefined || !slot_category) {
        await trx.rollback();
        return res.status(400).json({
          success: false,
          error: null,
          data: null,
          message: 'slotIds, slot_status and slot_category are required.',
        });
      }

      const ids = Array.isArray(slotIds) ? slotIds : [slotIds];
      let updatedCount = 0;

      if (slot_category == 'master') {
        // Update master slots
        const [masterCount] = await vmsbMasterSlots.update(
          { slot_status },
          { where: { id: ids }, transaction: trx }
        );
        updatedCount += masterCount;

        const [childCount] = await vmsbSlots.update(
          { slot_status },
          { where: { slot_master_id: ids }, transaction: trx }
        );
        updatedCount += childCount;
        if (slot_status == 0) {
          const [result] = await sequelize.query(
            `
            SELECT 
              m.id AS master_slot_id,
              COUNT(b.id) AS booking_count
            FROM vmsb_master_slots m
            LEFT JOIN vmsb_slots ms 
              ON ms.slot_master_id = m.id AND ms.slot_status = '1'
            LEFT JOIN vmsb_booking_details b 
              ON b.slot_id = ms.id
            WHERE m.slot_status = '1' 
              AND m.id = :masterId
            GROUP BY m.id;
            `,
            { replacements: { masterId: ids[0] }, transaction: trx }
          );

          if (result && result.booking_count > 0 && slot_status === 0) {
            await trx.rollback();
            return res.status(400).json({
              success: false,
              error: null,
              data: null,
              message: `Cannot deactivate master slot ${result.master_slot_id} — active bookings exist.`,
            });
          }
        }
      }

      else if (slot_category == 'child') {
        const [childCount] = await vmsbSlots.update(
          { slot_status },
          { where: { id: ids }, transaction: trx }
        );
        updatedCount += childCount;

        const childSlot = await vmsbSlots.findOne({
          where: { id: ids },
          attributes: ['slot_master_id'],
          transaction: trx,
          raw: true,
        });

        if (!childSlot) {
          await trx.rollback();
          return res.status(404).json({
            success: false,
            error: 'Child slot not found',
            data: null,
            message: 'Child slot not found',
          });
        }

        const masterId = childSlot.slot_master_id;

        if (slot_status == 0) {
          const activeChildCount = await vmsbSlots.count({
            where: { slot_master_id: masterId, slot_status: 1 },
            transaction: trx,
          });

          if (activeChildCount === 0) {
            await vmsbMasterSlots.update(
              { slot_status: 0 },
              { where: { id: masterId }, transaction: trx }
            );
          }
        }

        if (slot_status == 1) {
          await vmsbMasterSlots.update(
            { slot_status: 1 },
            { where: { id: masterId }, transaction: trx }
          );
        }
      }

      else {
        await trx.rollback();
        return res.status(400).json({
          success: false,
          error: 'Invalid slot_category. Use "master" or "child".',
          data: null,
          message: 'Invalid slot_category. Use "master" or "child".',
        });
      }

      if (updatedCount == 0) {
        await trx.rollback();
        return res.status(404).json({
          success: false,
          error: 'No slots updated. Check slotIds.',
          data: null,
          message: 'No slots updated. Check slotIds.',
        });
      }

      await trx.commit();
      return res.status(200).json({
        success: true,
        error: null,
        data: null,
        message: 'Slot status updated successfully.',
        updatedCount,
      });

    } catch (err) {
      console.error('updateSlotStatus error:', err);
      if (trx) await trx.rollback();
      next(err);
    }
  }


  static async masterSlots(req, res, next) {
    try {
      const { page, limit, offset } = PaginationService.getPaginationParams(req.query);
      const {
        venue_id,
        facility_id,
        zone_id,
        cluster_id,
        start_time,
        end_time,
        slot_status,
        sport_id,
        show_future_slots_only
      } = req.query;

      // Base query for filtering
      const baseQuery = `
                    from vmsb_master_slots a 
                    left join vms_clusters c on c.id = a.cluster_id and c.cluster_status = 1
                    left join vms_venues v on v.id = a.venue_id and v.venue_status = 1
                    left join vms_zones z on z.id = a.zone_id and z.zone_status = 1
                    left join ref_sports_name s on s.sport_id = a.sport_id
                    where a.id is not null
                    ${cluster_id ? 'and a.cluster_id = :cluster_id' : ''} 
                    ${venue_id ? 'and a.venue_id = :venue_id' : ''}
                    ${facility_id ? 'and a.facility_id = :facility_id' : ''}
                    ${zone_id ? 'and a.zone_id = :zone_id' : ''}
                     ${slot_status ? 'and a.slot_status = :slot_status' : ''}
                    ${sport_id ? 'and a.sport_id = :sport_id' : ''}
                    ${start_time && end_time ? 'and a.slot_from_date >= :start_time and a.slot_to_date <= :end_time' : ''}
                    ${start_time && !end_time ? 'and a.slot_from_date = :start_time' : ''}
                    ${!start_time && end_time ? 'and a.slot_to_date = :end_time' : ''}
                    ${show_future_slots_only == 'true'
                        ? "and STR_TO_DATE(CONCAT(a.slot_from_date, ' ', a.slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')"
                        : ''
                    }
                `;

      // Count query for pagination
      const countQuery = `select COUNT(DISTINCT a.id) as count ${baseQuery}`;
      const [countResult] = await sequelize.query(countQuery, {
        replacements: { cluster_id, venue_id, facility_id, zone_id, start_time, end_time, slot_status,sport_id },
        logging: false
      });
      const totalItems = countResult[0]?.count || 0;
      const totalPages = Math.ceil(totalItems / limit);
      
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;

      // Data query with limit + offset
      const dataQuery = `
                select 
                    a.id,
                    a.cluster_id,
                    a.venue_id,
                    a.facility_id,
                    a.zone_id,
                    a.sport_id,
                    a.slot_from_date,
                    a.slot_to_date,
                    a.slot_from_time,
                    a.slot_to_time,
                    a.slot_duration_time,
                    a.slot_status,
                    a.total_slot,
                    DATE_FORMAT(STR_TO_DATE(a.start_time, '%h:%i:%s %p'), '%h:%i %p') as start_time,
                    DATE_FORMAT(STR_TO_DATE(a.end_time, '%h:%i:%s %p'), '%h:%i %p') as end_time,
                    v.venue_name,
                    c.cluster_name,
                    z.zone_name,
                    z.zone_code,
                    s.sport_name,
                    a.admin_slot_capacity,
                    a.slot_capacity
                ${baseQuery}
                GROUP BY a.id
                order by a.id desc
                limit :limit offset :offset
            `;

      const [rows] = await sequelize.query(dataQuery, {
        replacements: { cluster_id, venue_id, facility_id, zone_id, start_time, end_time, slot_status, limit, offset,sport_id },
        logging: false
      });
      const [sportsDropdown] = await sequelize.query(
        `select distinct a.sport_id, s.sport_name ${baseQuery}`,
        { replacements: {cluster_id, venue_id, facility_id, zone_id, start_time, end_time, slot_status,sport_id} }
      );
    
      const [clustersDropdown] = await sequelize.query(
        `select distinct a.cluster_id, c.cluster_name ${baseQuery} and a.cluster_id is not null`,
        { replacements: {cluster_id, venue_id, facility_id, zone_id, start_time, end_time, slot_status,sport_id}}
      );
    
      const [zonesDropdown] = await sequelize.query(
        `select distinct a.zone_id, z.zone_name, z.zone_code ${baseQuery} and a.zone_id is not null`,
        { replacements: {cluster_id, venue_id, facility_id, zone_id, start_time, end_time, slot_status, sport_id} }
      );
    
      const [venuesDropdown] = await sequelize.query(
        `select distinct a.venue_id, v.venue_name ${baseQuery} and a.venue_id is not null`,
        { replacements: {cluster_id, venue_id, facility_id, zone_id, start_time, end_time, slot_status, sport_id} }
      );

      return res.status(200).send({
        data: rows,
        statusCode: 200,
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage,
        hasPrevPage,
        dropdowns: {
          sports: sportsDropdown,
          clusters: clustersDropdown,
          zones: zonesDropdown,
          venues: venuesDropdown
        },
      });
    } catch (err) {
      next(err);
    }
  }
  static async getChildSlots(req, res, next) {
    try {
      const { page, limit, offset } = PaginationService.getPaginationParams(req.query);
      let { zone_id, slot_status, start_time, end_time, show_future_slots_only, subscription } = req.query;
      const master_slot_id = req.params.id;

      // ---------- FIX #1: Normalize subscription ----------
      subscription =
        subscription && subscription !== "undefined" && subscription !== ""
          ? Number(subscription)
          : null;

      // Convert zone_id into number (EVEN IF ARRAY OK)
      if (zone_id) zone_id = Number(zone_id);

      start_time = decodeURIComponent(start_time);
      end_time = decodeURIComponent(end_time);

      let [[{ id }]] = await sequelize.query(
        `select id from vmsb_slots where slot_master_id = :master_slot_id limit 1`,
        { replacements: { master_slot_id } }
      );

      let slotId = id;

      // ---------------- BASE QUERY ---------------- //
      const baseQuery = `
                FROM vmsb_slots a 
                LEFT JOIN vms_clusters c ON c.id = a.cluster_id AND c.cluster_status = 1
                LEFT JOIN vms_venues v ON v.id = a.venue_id AND v.venue_status = 1
                LEFT JOIN vms_zones z ON z.id = a.zone_id AND z.zone_status = 1
                LEFT JOIN vms_facilities f ON f.id = a.facility_id AND f.facility_status = 1
                LEFT JOIN ref_sports_name s ON s.sport_id = a.sport_id
                LEFT JOIN vmsb_subscription_plans vsp ON vsp.facility_id = f.id
                  AND vsp.zone_id = a.zone_id
                  AND (:subscription IS NULL OR vsp.duration_months = :subscription)
                WHERE a.slot_master_id IS NOT NULL
                AND a.slot_master_id = :master_slot_id
                ${subscription ? 'AND vsp.duration_months = :subscription' : ''}
                ${zone_id ? 'AND a.zone_id = :zone_id' : ''}
                ${slot_status ? 'AND a.slot_status = :slot_status' : ''}
                ${start_time && end_time && start_time !== 'undefined' && end_time !== 'undefined'
                  ? `AND STR_TO_DATE(a.slot_from_time, '%h:%i %p') >= STR_TO_DATE(:start_time, '%h:%i %p')
                      AND STR_TO_DATE(a.slot_to_time, '%h:%i %p') <= STR_TO_DATE(:end_time, '%h:%i %p')`
                  : ''
        }
        ${show_future_slots_only == 'true'
          ? "AND STR_TO_DATE(CONCAT(a.slot_from_date, ' ', a.slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')"
          : ''
        }
    `;

      // ---------------- COUNT QUERY ---------------- //
      const countQuery = `SELECT COUNT(DISTINCT a.id) as count, a.id ${baseQuery}`;

      const [countResult] = await sequelize.query(countQuery, {
        replacements: {
          subscription, // FIXED
          master_slot_id,
          zone_id,
          slot_status,
          start_time,
          end_time
        },
        type: Sequelize.QueryTypes.SELECT
      });

      const totalItems = countResult?.count || 0;
      slotId = slotId ? slotId : countResult?.id;

      // ---------------- VENUE METADATA ---------------- //
      let [[venue]] = await sequelize.query(
        `
          SELECT
              JSON_OBJECT(
                  'id', v.id,
                  'venue_code', v.venue_code,
                  'venue_name', v.venue_name,
                  'venue_address', v.venue_address,
                  'venue_capacity', v.venue_capacity,
                  'supervisor_name', v.supervisor_name,
                  'venue_rating', v.venue_rating,
                  'venue_gallery_url', v.venue_gallery_url,
                  'geofencing_type', v.geofencing_type,
                  'coordinates', v.coordinates,
                  'venue_description', v.venue_description,
                  'image_url', v.image_url,
                  'venue_radius', v.venue_radius,
                  'supervisor_contact', v.supervisor_contact,
                  'supervisor_email', v.supervisor_email,
                  'supervisor_id', v.supervisor_id,
                  'cluster_id', v.cluster_id,
                  'created_by', v.created_by,
                  'assigned_to', v.assigned_to
              ) AS venue,
              (
                  SELECT JSON_ARRAYAGG(JSON_OBJECT(
                             'id', ds.sport_id,
                             'sport_name', ds.sport_name
                         ))
                  FROM (
                      SELECT DISTINCT s.sport_id, s.sport_name
                      FROM vmsb_slots b2
                      LEFT JOIN ref_sports_name s ON s.sport_id = b2.sport_id
                      WHERE b2.venue_id = v.id
                  ) ds
              ) AS sports,
              JSON_OBJECT(
                  'id', z.id,
                  'zone_name', z.zone_name,
                  'zone_capacity', z.zone_capacity,
                  'zone_code', z.zone_code
              ) AS zone,
              (
                SELECT JSON_ARRAYAGG(JSON_OBJECT(
                           'id', ff.id,
                           'facility_name', ff.facility_name,
                           'facility_amenities', ff.facility_amenities
                       ))
                FROM vms_facilities ff
                WHERE ff.venue_id = v.id
                  AND ff.facility_status = 1
              ) AS facility
          FROM vmsb_slots b
          LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
          LEFT JOIN vms_zones z ON z.id = b.zone_id AND z.zone_status = 1
          WHERE b.venue_id = (SELECT venue_id FROM vmsb_slots WHERE id = :slotId LIMIT 1)
          GROUP BY v.id, z.id
          LIMIT 1;
      `,
        { replacements: { slotId } }
      );

      // ---------------- SUBSCRIPTION DROPDOWN ---------------- //
      let [subscriptionDropdown] = await sequelize.query(
        `
            SELECT
              sp.id,  
              sp.name,
              sp.duration_months,
              sp.price,
              sp.facility_id,
              sp.zone_id
            FROM vmsb_subscription_plans sp
            WHERE sp.facility_id = (
                SELECT facility_id FROM vmsb_slots WHERE id = :slotId LIMIT 1
            )
            AND sp.zone_id = :zone_id
            GROUP BY sp.duration_months
            ORDER BY sp.duration_months ASC
      `,
        {
          replacements: { slotId, zone_id },
          raw: true
        }
      );

      // ---------------- MAIN DATA QUERY ---------------- //
      const dataQuery = `
                SELECT
                    a.id,
                    a.cluster_id,
                    a.venue_id,
                    a.facility_id,
                    a.zone_id,
                    a.sport_id,
                    a.slot_from_date,
                    a.slot_to_date,
                    a.slot_from_time,
                    a.slot_to_time,
                    a.slot_duration_time,
                    a.slot_status,
                    a.slot_capacity,
                    a.admin_slot_capacity,
                    v.venue_name,
                    c.cluster_name,
                    z.zone_name,
                    s.sport_name,
                    CONCAT_WS(' - ',
                      DATE_FORMAT(STR_TO_DATE(a.slot_from_time, '%l:%i %p'), '%h:%i %p'),
                      DATE_FORMAT(STR_TO_DATE(a.slot_to_time, '%l:%i %p'), '%h:%i %p')
                    ) AS StartEndTime,
                   CONCAT(vsp.duration_months, ' Month') AS subscription,
                   CONCAT('₹', vsp.price) AS price,
                    vsp.id AS subscription_id
                ${baseQuery}
                GROUP BY a.id, a.facility_id
                ORDER BY 
                  a.slot_from_date ASC,
                  STR_TO_DATE(a.slot_from_time, '%h:%i %p') ASC,
                  a.zone_id ASC
                LIMIT :limit OFFSET :offset
    `;

      const rows = await sequelize.query(dataQuery, {
        replacements: {
          subscription, // FIXED
          master_slot_id,
          zone_id,
          slot_status,
          start_time,
          end_time,
          limit,
          offset
        },
        type: Sequelize.QueryTypes.SELECT
      });

      // ---------------- MERGE FACILITY AMENITIES ---------------- //
      if (!venue) {
        venue = { facilities_amenities: [], facility: [] };
      } else {
        venue.facilities_amenities = [];
      }

      venue.facility?.map((f) => {
        if (f.facility_amenities && Array.isArray(f.facility_amenities)) {
          f.facility_amenities.forEach((amenity) => {
            if (!venue.facilities_amenities.includes(amenity)) {
              venue.facilities_amenities.push(amenity);
            }
          });
        }
      });

      // ---------------- RESPONSE ---------------- //
      return res.status(200).json({
        error: null,
        data: rows,
        metaData: venue || null,
        subscriptionDropdown,
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
        totalItems,
        itemsPerPage: limit,
        hasNextPage: page < Math.ceil(totalItems / limit),
        hasPrevPage: page > 1,
        success: true,
        statusCode: 200
      });

    } catch (err) {
      console.log(err, "err");
      next(err);
    }
  }



//  // slots Methods
 static async getAllSlots(req, res, next) {
    try {
      const { page, limit, offset } = PaginationService.getPaginationParams(
        req.query
      );
      const {
        venue_id,
        facility_id,
        zone_id,
        cluster_id,
        start_date,
        end_date,
        slot_status,
        show_future_slots_only,
        subscription_plan,
        sport_id,
      } = req.query;

        let whereConditions = [];

        if (req?.user?.user_level !== undefined && req.user.user_level === 5) {
            whereConditions.push('b.slot_status = 1');
        }

        const replacements = { limit, offset };

        if (venue_id) {
            whereConditions.push('b.venue_id = :venue_id');
            replacements.venue_id = venue_id;
        }
        if (facility_id) {
            whereConditions.push('b.facility_id = :facility_id');
            replacements.facility_id = facility_id;
        }

        if (zone_id) {
            whereConditions.push('b.zone_id = :zone_id');
            replacements.zone_id = zone_id;
        }
        if (cluster_id) {
            whereConditions.push('b.cluster_id = :cluster_id');
            replacements.cluster_id = cluster_id;
        }

      if (slot_status) {
        whereConditions = whereConditions.filter(
          (cond) => !cond.includes("b.slot_status")
        );
        whereConditions.push("b.slot_status = :slot_status");
        replacements.slot_status = slot_status;
      }

      if (start_date && end_date) {
        whereConditions.push(
          "b.slot_from_date >= :start_date AND b.slot_from_date <= :end_date"
        );
        replacements.start_date = start_date;
        replacements.end_date = end_date;
      } else if (start_date) {
        whereConditions.push("b.slot_from_date = :start_date");
        replacements.start_date = start_date;
      } else if (end_date) {
        whereConditions.push("b.slot_to_date = :end_date");
        replacements.end_date = end_date;
      }
    
      // Optional filter for future slots only
      //   if (show_future_slots_only == "true") {
      //     whereConditions.push(
      //       "STR_TO_DATE(CONCAT(b.slot_from_date, ' ', b.slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')"
      //     );
      //   }

      if (subscription_plan) {
        whereConditions.push("sp.duration_months = :subscription_plan");
        replacements.subscription_plan = subscription_plan;
      }

        // sports_id filter
        if (sport_id) {
            whereConditions.push('b.sport_id = :sport_id');
            replacements.sport_id = sport_id;
        }

        // Add a default WHERE condition if no conditions are set
        const whereClause = whereConditions.length > 0 ? whereConditions.join(' AND ') : '1=1';

        const bookings = await sequelize.query(
            `SELECT 
                b.*,
                c.cluster_name as cluster_name ,
                JSON_OBJECT(
                    'id', v.id,
                    'venue_code', v.venue_code,
                    'venue_name', v.venue_name,
                    'venue_address', v.venue_address,
                    'venue_capacity', v.venue_capacity,
                    'supervisor_name', v.supervisor_name,
                    'venue_rating', v.venue_rating,
                    'venue_gallery_url', v.venue_gallery_url,
                    'geofencing_type', v.geofencing_type,
                    'coordinates', v.coordinates,
                    'venue_description', v.venue_description,
                    'image_url', v.image_url,
                    'venue_radius', v.venue_radius,
                    'supervisor_contact', v.supervisor_contact,
                    'supervisor_email', v.supervisor_email,
                    'supervisor_id', v.supervisor_id,
                    'cluster_id', v.cluster_id,
                    'created_by', v.created_by,
                    'assigned_to', v.assigned_to
                ) as venue,
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'id', sp.id,
                        'name', sp.name
                    )
                ) AS subscription_plan,
                JSON_OBJECT(
                    'id', s.sport_id,
                    'sport_name', s.sport_name
                ) as sport,
                JSON_OBJECT(
                    'id', z.id,
                    'zone_name', z.zone_name
                ) as zone
            FROM vmsb_slots b
            LEFT JOIN vms_clusters c ON c.id = b.cluster_id AND c.cluster_status = 1
            LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
            LEFT JOIN vms_zones z ON z.id = b.zone_id AND z.zone_status = 1
            LEFT JOIN ref_sports_name s ON s.sport_id = b.sport_id
            LEFT JOIN vmsb_subscription_plans sp ON sp.facility_id = b.facility_id
            WHERE ${whereClause}
            GROUP BY id
            ORDER BY b.slot_from_date DESC
            LIMIT :limit OFFSET :offset`,
        {
          replacements,
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      // Get total count for pagination - removed unnecessary ORDER BY and LIMIT from count query
      const [countResult] = await sequelize.query(
        `SELECT COUNT(*) as total 
            FROM vmsb_slots b
            LEFT JOIN vms_clusters c ON c.id = b.cluster_id AND c.cluster_status = 1
            LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
            LEFT JOIN vms_zones z ON z.id = b.zone_id AND z.zone_status = 1
            LEFT JOIN ref_sports_name s ON s.sport_id = b.sport_id
            LEFT JOIN vmsb_subscription_plans sp ON sp.facility_id = b.facility_id
            WHERE ${whereClause}`,
        {
          replacements,
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      const count = countResult.total;
      const totalPages = Math.ceil(count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;

        return res.status(200).json({
            error: null,
            status: true,
            message: "Slots retrieved successfully",
            data: bookings,
            currentPage: page,
            totalPages: totalPages,
            totalItems: count,
            itemsPerPage: limit,
            hasNextPage: hasNextPage,
            hasPrevPage: hasPrevPage
        });
    } catch (error) {
        // console.log(error);
        return next(error);
    }
}


/****
 *  title :-  get all getAllSlots 
 *  Description :  get all slots of all data
 * 
 */


static async getAllSlots_old(req,res)  {
    
    try {
        const AllSlots = await vmsbSlots.findAll();
        if(!AllSlots){ return res.status(404).json({message : i18next.t('Slotscheckapimsgnotfoundstatus') })}

        res.status(200).json({ message: i18next.t('checkapimsgstatus') , data : AllSlots });
    } catch (error){
        res.status(500).json({ error:error.message});
    }
};

// export default getAllSlots;






/***
 * 
 *  title : delete slots 
 *  description : it is used to add the slots  data 
 */



static async deleteslots(req,res)  {
   
    try {
        // const {error} = slotsSchema.validate(req.body);
        // if(error){
        //     return res.status(400).json({ error: error.details[0].message });
        // }
        const {id} = req.params;
        // console.log("id")
        // console.log(id)
        if(!id){
            return res.status(404).json({ error: i18next.t('subscriptionNotExits') });
        }
        const slotsSchemacheck = await vmsbSlots.findByPk(id);

        // console.log(slotsSchemacheck)

        if(!slotsSchemacheck){
            return res.status(404).json({ error: i18next.t('subscriptionNotExits') });
        }

        const slotsData = await slotsSchemacheck.destroy({
            where:{id:id}
        });
        // console.log('User saved:', slotsData.toJSON());

        if(!slotsData){ return res.status(404).json({message : i18next.t('slotsnotfound')})}
        res.status(200).json({ message:  i18next.t('successmsgdataDeleted'),data: {}});

    } catch (error){
        res.status(500).json({ error:error.message});
    }
}


/***
 * 
 *  title : update the  slots by Id
 *  description : it is used to get the data by ID
 */

static async  getSlotsByIdExits(req, res)  {
    try {
        const {cluster_id,venue_id,facility_id,zone_id,sport_id} = req.query;


        const subscriptionDataById = await vmsbSlots.findAll({ 
            where: {
                cluster_id : cluster_id,
                venue_id : venue_id,
                facility_id : facility_id,
                zone_id : zone_id,
                sport_id : sport_id,
            }
        });
        if(!subscriptionDataById){ return res.status(404).json({message : i18next.t('Slotscheckapimsgnotfoundstatus') })}

        res.status(200).json({ message: i18next.t('checkapimsgstatus') , data :subscriptionDataById});

    } catch (error){

        res.status(500).json({ error:error.message});

    }
      
};



  static async editSlots(req, res, next) {
    const trx = await sequelize.transaction();
    try {
      const { id } = req.params;
      const { subscriptionPlans, slot_capacity,zone_id } = req.body;

      const slotRecord = await vmsbMasterSlots.findByPk(id);
      if (!slotRecord) {
        await trx.rollback();
        return res.status(404).json({ status: false, data: null, error: null, message: 'Slot not found' });
      }

      if (slot_capacity !== undefined) {
        const [maxBookingResult] = await sequelize.query(
          `
          SELECT COUNT(b.id) AS maxBooking
          FROM vmsb_slots s
          LEFT JOIN vmsb_booking_details b 
              ON b.slot_id = s.id
              AND b.booking_status = 'Completed'
              AND b.is_deleted = '0'
          WHERE s.slot_master_id = :masterId
            AND s.slot_status = 1
          GROUP BY s.id
          ORDER BY maxBooking DESC
          LIMIT 1;
        `,
          {
            replacements: { masterId: id },
            type: Sequelize.QueryTypes.SELECT,
            transaction: trx,
            logging: false
          }
        );

        const maxCapacityCount = maxBookingResult?.maxBooking || 0;
        if (maxCapacityCount > slot_capacity) {
          await trx.rollback();
          return res.status(400).json({
            data: null,
            message: `Capacity limit must be at least ${maxCapacityCount}`,
            error: null,
            statusCode: 400,
            success: false,
          });
        }

        await slotRecord.update({ total_capacity: slot_capacity }, { transaction: trx, logging: false });

        await vmsbSlots.update(
          { slot_capacity: slot_capacity, admin_slot_capacity: slot_capacity },
          {
            where: { slot_master_id: id },
            transaction: trx,
            logging: false
          }
        );
        await vmsbMasterSlots.update(
          { slot_capacity: slot_capacity, admin_slot_capacity: slot_capacity },
          {
            where: { id },
            transaction: trx,
            logging: false
          }
        );
      }

      if (subscriptionPlans && Array.isArray(subscriptionPlans)) {
        const facility_id = slotRecord.facility_id;
        const cluster_id = slotRecord.cluster_id;
        const venue_id = slotRecord.venue_id;

        const subscriptionPlanIds = subscriptionPlans
          .filter(plan => plan.id !== null)
          .map(plan => plan.id);

        await SubscriptionPlan.destroy({
          where: {
            facility_id,
            zone_id: zone_id,
            cluster_id: cluster_id,
            venue_id: venue_id,
            id: { [Op.notIn]: subscriptionPlanIds },
          },
          transaction: trx,
          logging: false
        });

        const existingPlans = await SubscriptionPlan.findAll({
          where: {
            facility_id,
            [Op.or]: [
              { id: { [Op.in]: subscriptionPlanIds } },
              {
                duration_months: {
                  [Op.in]: subscriptionPlans
                    .filter(plan => plan.id === null)
                    .map(plan => plan.duration_months),
                }
              }
            ]
          },
          attributes: ['id', 'duration_months'],
          transaction: trx,
          logging: false
        });

        // ✅ Extract existing IDs from existing plans
        const existingIds = existingPlans.map(p => p.id);
        const existingDurations = existingPlans.map(p => p.duration_months);

        // ✅ Merge both existing and new plans for UPSERT
        const upsertPlans = subscriptionPlans.map(plan => ({
          id: plan.id ?? null,
          name: `${plan.duration_months} Month Subscription`,
          duration_months: plan.duration_months,
          price: plan.price,
          facility_id,
          zone_id,
          cluster_id,
          venue_id,
        }));

        // 🟡 Use bulkCreate with updateOnDuplicate for UPSERT
        await SubscriptionPlan.bulkCreate(upsertPlans, {
          updateOnDuplicate: ['id', 'price', 'name', 'duration_months'], // fields to update
          transaction: trx,
          logging: false,
        });

      }

      await trx.commit();

      return res.status(200).json({
        message: 'Slot updated successfully',
        data: slotRecord.toJSON(),
      });

    } catch (err) {
      console.error('❌ Error updating slot:', err.message);
      await trx.rollback();
      return next(err);
    }
  }

  static async editSlotsValidationForSubscriptionPlans(req, res, next) {
    const { id } = req.params; // slot_id

    try {

      const activeBookings = await sequelize.query(
        `
        SELECT 
          bd.id,
          bd.booking_status,
          sp.duration_months,
          bd.booking_time AS order_date,
          DATE_ADD(DATE(bd.booking_time), INTERVAL sp.duration_months MONTH) AS subscription_end_date,
          u.name AS user_name,
          vs.slot_from_time,
          vs.slot_to_time
        FROM vmsb_booking_details bd
        LEFT JOIN vmsb_subscription_plans sp ON sp.id = bd.subscription_plan
        LEFT JOIN vmsb_orders o ON o.booking_id = bd.id AND o.status = 'CHARGED'
        LEFT JOIN users u ON u.id = bd.user_id
        LEFT JOIN vmsb_slots vs ON vs.id = bd.slot_id AND vs.is_status = 1
        WHERE
          bd.subscription_plan = :subscriptionPlanId
          AND bd.is_status = 1
          AND bd.booking_status = 'Completed'
          AND CURDATE() BETWEEN DATE(bd.booking_time)
          AND DATE_ADD(DATE(bd.booking_time), INTERVAL sp.duration_months MONTH)
        ORDER BY bd.booking_time DESC
      `,
        {
          replacements: { subscriptionPlanId: id },
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      // --------------------------------------------------------------
      // If we found an active subscription → BLOCK edit
      // --------------------------------------------------------------
      if (activeBookings.length > 0) {
        const booking = activeBookings[0];
        const formattedDate = new Date(booking.subscription_end_date).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
        return res.status(400).json({
          data: null,
          warning: 'Unable to Edit subscription plan',
          note: `This subscription plan cannot be modified as it's currently part of an active subscription. User "${booking.user_name}" has an ongoing booking that expires on ${formattedDate}. Please wait until the subscription ends or contact the user.`,
          statusCode: 400,
          success: false,
        });
      }

      return res.status(200).json({
        success: true,
        statusCode: 200,
        warning: null,
        note: 'subscription plan is available for editing',
        error: null,
        data: null,
      });

    } catch (err) {
      return next(err);
    }
  }

static async editChildSlot(req, res, next) {
  const trx = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { capacity } = req.body;

    if (!id || capacity === undefined) {
      await trx.rollback();
      return res.status(400).json({
        data: null,
        message: "Slot ID and capacity are required.",
        error: null,
        statusCode: 400,
        success: false,
      });
    }

    const [maxBookingResult] = await sequelize.query(
      `
        SELECT COUNT(b.id) AS maxBooking
        FROM vmsb_slots s
        LEFT JOIN vmsb_booking_details b 
          ON b.slot_id = s.id
          AND b.booking_status = 'Completed'
          AND b.is_deleted = '0'
        WHERE s.id = :slotId
          AND s.slot_status = 1
        GROUP BY s.id
        ORDER BY maxBooking DESC
        LIMIT 1;
      `,
      {
        replacements: { slotId: id },
        type: Sequelize.QueryTypes.SELECT,
        transaction: trx,
        logging: false,
      }
    );

    const maxCapacityCount = maxBookingResult?.maxBooking || 0;

    // ✅ Capacity validation
    // console.log(maxCapacityCount ,capacity,"capcity")
    if (maxCapacityCount > capacity) {
      await trx.rollback();
      return res.status(400).json({
        data: null,
        message: `Capacity limit must be at least ${maxCapacityCount}`,
        error: null,
        statusCode: 400,
        success: false,
      });
    }

    // ✅ Update slot capacity
    const [updatedRows] = await vmsbSlots.update(
      { slot_capacity: capacity, admin_slot_capacity: capacity },
      {
        where: { id },
        transaction: trx,
        logging: false,
      }
    );

    if (!updatedRows) {
      await trx.rollback();
      return res.status(404).json({
        data: null,
        message: "Slot not found.",
        error: null,
        statusCode: 404,
        success: false,
      });
    }

    await trx.commit();

    return res.status(200).json({
      data: { id, capacity },
      message: "Slot capacity updated successfully.",
      error: null,
      statusCode: 200,
      success: true,
    });
  } catch (err) {
    await trx.rollback();
    return next(err);
  }
}





/***
 * 
 *  title : delete slots 
 *  description : it is used to add the slots  data 
 */



static async deleteslotsbyZonedetails(req,res)  {
   
    try {
        
        const cluster_id = req.query.cluster_id;
        const venue_id = req.venue_id;
        const facility_id = req.facility_id;
        const zone_id = req.zone_id;

        const slot_from_date = req.start_date;
        const slot_to_date = req.zone_id;


        // console.log("id")
        // console.log(id)


        if(!id){
            return res.status(404).json({ error: i18next.t('subscriptionNotExits') });
        }

        const slotsSchemacheck = await vmsbSlots.findByPk(id);

        // console.log(slotsSchemacheck)

        if(!slotsSchemacheck){
            return res.status(404).json({ error: i18next.t('subscriptionNotExits') });
        }

        const slotsData = await slotsSchemacheck.destroy({
            where:{
                id:id,
                cluster_id:cluster_id,
                venue_id:venue_id,
                facility_id:facility_id,
                slot_from_date : slot_from_date,
                slot_to_date : slot_to_date
            }
        });
        
        // console.log('User saved:', slotsData.toJSON());

        if(!slotsData){ return res.status(404).json({message : i18next.t('slotsnotfound')})}
        res.status(200).json({ message:  i18next.t('successmsgdataDeleted'),data: {}});

    } catch (error){
        res.status(500).json({ error:error.message});
    }

}


static async  getSlotsById(req, res)  {
        try {
            const {id} = req.params;
            const vmsbid = await vmsbSlots.findOne({ where: {id}});

            if(!vmsbid){ return res.status(404).json({message : i18next.t('Slotscheckapimsgnotfoundstatus') })}

            // let whereConditionsvalue = ['b.slot_status = 1']; // Add default slot_status condition
            let whereConditionsvalue = []; // Add default slot_status condition
            const replacements = {  };
            
            if (id) {
                whereConditionsvalue.push('b.id = :id');
                replacements.id = id;
            }
            
            const whereClause = whereConditionsvalue.join(' AND ');
            const subscriptionDataById = await sequelize.query(
                    `SELECT 
                        b.*,
                        JSON_OBJECT(
                            'id', v.id,
                            'venue_code', v.venue_code,
                            'venue_name', v.venue_name,
                            'venue_address', v.venue_address,
                            'venue_capacity', v.venue_capacity,
                            'supervisor_name', v.supervisor_name,
                            'venue_rating', v.venue_rating,
                            'venue_gallery_url', v.venue_gallery_url,
                            'geofencing_type', v.geofencing_type,
                            'coordinates', v.coordinates,
                            'venue_description', v.venue_description,
                            'image_url', v.image_url,
                            'venue_radius', v.venue_radius,
                            'supervisor_contact', v.supervisor_contact,
                            'supervisor_email', v.supervisor_email,
                            'supervisor_id', v.supervisor_id,
                            'cluster_id', v.cluster_id,
                            'created_by', v.created_by,
                            'assigned_to', v.assigned_to
                        ) as venue,
                        JSON_OBJECT(
                            'id', s.sport_id,
                            'sport_name', s.sport_name
                        ) as sport,
                        JSON_OBJECT(
                            'id', z.id,
                            'zone_name', z.zone_name,
                            'zone_capacity', z.zone_capacity
                        ) as zone
                    FROM vmsb_slots b
                    LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
                    LEFT JOIN vms_zones z ON z.id = b.zone_id AND z.zone_status = 1
                    LEFT JOIN ref_sports_name s ON s.sport_id = b.sport_id
                    WHERE ${whereClause}
                    ORDER BY b.slot_from_date DESC`,
                    {
                        replacements,
                        type: Sequelize.QueryTypes.SELECT,
                        logging: false
                    }
                );

            if(!subscriptionDataById){ return res.status(404).json({message : i18next.t('Slotscheckapimsgnotfoundstatus') })}

            res.status(200).json({ message: i18next.t('checkapimsgstatus') , data :subscriptionDataById});

        } catch (error){

            res.status(500).json({ error:error.message});

        }
    };


static async getAllSports(req,res) {
    try {
        const [sports] = await sequelize.query(`select sport_id, sport_name from ref_sports_name where active_status='active';`)
        // console.log('sports: ', sports);
        return res.status(200).json({data: sports})
    } catch (error) {
      // console.log(error?.message);
      return res.status(500).json({ error: error?.message });
    }
  }

  static async checkSubscriptionPlanExists(req, res, next) {
    try {
      const { facility_id, cluster_id, venue_id, duration_month, zone_id } = req.query;

      if (!facility_id || !cluster_id || !venue_id || !duration_month || !zone_id) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const zoneArray = String(zone_id)
        .split(",")
        .map(z => Number(z.trim()))
        .filter(z => !isNaN(z));

      const [existed_subscription_plan] = await sequelize.query(
        `SELECT 
             duration_months,
             GROUP_CONCAT(DISTINCT zone_id) AS matched_zone_ids,
             COUNT(*) AS existed_count
           FROM vmsb_subscription_plans
           WHERE
             cluster_id = :cluster_id
             AND venue_id = :venue_id
             AND facility_id = :facility_id
             AND duration_months = :duration_month
             AND zone_id IN (:zoneArray);`,
        {
          replacements: {
            facility_id: Number(facility_id),
            cluster_id: Number(cluster_id),
            venue_id: Number(venue_id),
            duration_month: Number(duration_month),
            zoneArray
          },
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      const [checkMasterSlots] = await sequelize.query(
        `SELECT start_time, end_time 
       FROM vmsb_master_slots 
       WHERE facility_id = :facility_id 
         AND cluster_id = :cluster_id 
         AND venue_id = :venue_id;`,
        {
          replacements: { facility_id, cluster_id, venue_id },
          type: Sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      const response = {
        count: existed_subscription_plan?.existed_count || 0,
        matched_zone_ids: existed_subscription_plan?.matched_zone_ids
          ? existed_subscription_plan.matched_zone_ids.split(",")
          : [],
      };

      if (existed_subscription_plan?.existed_count) {
        response.warning = `${existed_subscription_plan?.duration_months} month of Subscription already exists`;
        response.note = `You can’t create a subscription plan because the slot time overlaps with ${checkMasterSlots?.start_time} – ${checkMasterSlots?.end_time}.`;
      }

      return res.status(200).json(response);

    } catch (error) {
      throw new Error(error.message);
    }
  }

  static async updateMasterSlotCapacity(slot_master_id, slot_id) {
    try {


      // find the masterSLotId for find other slots to find the capcity if all the slot_capcity is 0 update the master_slot_capcity = 0 else do nothing 
      const [capacityData] = await sequelize.query(
        `select SUM(slot_capacity) as total_capacity from vmsb_slots where slot_master_id = :masterSlotId AND id != :slotId;`,
        {
          replacements: { masterSlotId: slot_master_id, slotId: slot_id },
          type: Sequelize.QueryTypes.SELECT,
        }
      );

      if (capacityData && capacityData.total_capacity == 0) {
        await vmsbMasterSlots.update(
          { slot_capacity: 0 },
          {
            where: { id: slot_master_id },
            logging: false,
          }
        );
      }

      return { error: null, success: true };
    } catch (error) {
      return { error: error?.message, success: false };
    }
  }
}
