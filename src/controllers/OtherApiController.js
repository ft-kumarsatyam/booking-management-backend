import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';
import { generateToken, verifyToken,checkApiKey } from './authController.js';
import { token } from 'morgan';
import i18next from '../../i18n.js';
import Booking from '../models/Bookings/vmsbBookings.js' 
import Cluster from '../models/venue/M.cluster.js';
import Venue from '../models/venue/M.venue.js';
import Facility from '../models/venue/M.facility.js';
import Zone from '../models/venue/M.zone.js';
import baseController from './baseController.js'
import sequelize from '../config/database.js';
import vmsbSlots from '../models/Slots/vmsbSlots.js';
import Sequelize, { where } from 'sequelize';
import { UserRoles } from '../common/constant.js';
import error from '../utils/error.js';

export default class OtherApiController extends baseController {


    static async getVenues(req, res, next) {
        try{
            const allvenuedetails = await Venue.findAll({
                where : {
                    venue_status : '1'
                },
                order: [['created_at', 'DESC']] 
            });
            if(!allvenuedetails){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

            res.status(200).json({ message: i18next.t('statusgetAllData') , data : allvenuedetails });
            
        } catch (error){
            
            res.status(500).json({ error: error.message });
        }
    }

    static async getAllClusters(req, res, next) {
        try {
            const allclusterdetails = await Cluster.findAll({
                where: {
                    cluster_status: '1'
                },
                order: [['created_at', 'DESC']]
            });
            if (!allclusterdetails) return res.status(404).json({
                status: false,
                data: null,
                error: null,
                message: i18next.t('checkapimsgnotfoundstatus')
            });

            return res.status(200).json({
                message: i18next.t('statusgetAllData'),
                data: allclusterdetails,
                status: true,
                error: null
            });

        } catch (error) {
            return next(error)
        }
    }



    static async getAllVenueByClusterId(req, res, next){

        // const where = { is_deleted : false}
        const cluster_id = req.params.id;
        
        const exists = await Cluster.findOne({ where: { id: cluster_id, cluster_status: 1 } });

        if(!exists){
            res.status(404).json({
                error: "Cluster is not found",
                success: false,
                data: null,
                message: `No Cluster found with ID ${cluster_id}`
            })
        }

        try{
            const allVenuedetails = await Venue.findAll({
                where : {
                    venue_status : 1,
                    cluster_id : cluster_id
                }
            });
            if(!allVenuedetails){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

            res.status(200).json({ message: i18next.t('statusgetAllData') , data : allVenuedetails });

        }catch (error) {

            res.status(500).json({ error: error.message });
        }
    }



    


    static async getAllFacilityByVenueId(req,res,next){
        
        const venue_id = req.params.id;

        const existsa = await Venue.findOne({ where : { id : venue_id , venue_status : 1 } });
        if(!existsa){
            return res.status(404).json({
                error: "Venue is not found",
                success: false,
                data: null,
                message: `No Venue found with ID ${venue_id}`
            })
        }

        try{
           
            const result = await sequelize.query(`
                    SELECT
                        f.*,
                        rsn.sport_name,
                        JSON_ARRAYAGG(JSON_OBJECT(
                        'zone_code', z.zone_code,
                        'zone_id', z.id,
                        'zone_status', z.zone_status,
                        'zone_capacity', z.zone_capacity,
                        'zone_name', z.zone_name
                        )) AS zones
                    FROM
                        vms_facilities f
                    LEFT JOIN
                        vms_zones z ON z.facility_id = f.id AND z.zone_status = '1'
                    LEFT JOIN
                        ref_sports_name rsn ON rsn.sport_id = f.facility_type
                    WHERE
                        z.common_zone_status = 0 AND f.venue_id = :venueId AND f.facility_status = '1'
                    GROUP BY
                        f.id, rsn.sport_name
                    `, {
                    type: sequelize.QueryTypes.SELECT,
                    replacements: { venueId: venue_id }
                });

              
            if(!result){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

            res.status(200).json({ message: i18next.t('statusgetAllData') , data : result });

        }catch(error){
            return next(error)
            // res.status(500).json({ error: error.message });
        }

    }

    static async getAllZoneByVenueId (req,res,next){
        try {
            const { id }  = req.params
            let [data] = await sequelize.query(`
                SELECT
                	z.id,
                	z.zone_name
                FROM vmsb_master_slots vms
                	LEFT JOIN vms_zones z ON vms.zone_id = z.id
                WHERE
                	z.zone_status = '1' and z.venue_id = :id 
                GROUP by z.id
                ORDER BY
                	z.zone_name
	            `, { replacements: { id }, logging: false })


            return res.status(200).send({
                data,
                success : true,
                error : null,
                statusCode : 200,
                message : 'data not found'
            })
        } catch (error){
            return next(error)
        }
    }

    static async getAllSportsForSlotDP(req, res, next) {
        try {
            let [data] = await sequelize.query(`
                SELECT
                	rfs.sport_id AS id,
                	rfs.sport_name
                FROM
                	vmsb_master_slots vms
                	LEFT JOIN ref_sports_name rfs ON vms.id = rfs.sport_id
                WHERE
                	rfs.active_status = 'active'
                GROUP BY
                	rfs.sport_id
                ORDER BY
                	rfs.sport_name
                `, { replacements: { }, logging: false })
            return res.status(200).send({
                data,
                success: true,
                error: null,
                statusCode: 200,
                message: 'data not found'
            })
        } catch (error) {
            return next(error)
        }
    }



    static async getSportsDropDown (req,res,next){
        try{
            const sports = await sequelize.query("SELECT * FROM ref_sports_name where active_status='active' order by sport_name", { type: sequelize.QueryTypes.SELECT })
            return res.send({
                success: true,
                data: sports,
                message: null,
                error: null
            })
        }catch(err){
            next(err)
        }
    }

    static async postStatusOfCluster(req, res, next) {
        try {
            const { id, status } = req.query;
            if (!id || !status){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Required parameters missing",
                    error: null
                });
            }
            Cluster.findOne({ where: { id: id } })
                .then(async (cluster) => {
                    if (!cluster) {
                        return res.status(404).json({
                            success: false,
                            data: null,
                            message: "Cluster not found",
                            error: null
                        });
                    }

                    cluster.cluster_status = status;
                    await cluster.save();
                    return res.status(200).json({
                        success: true,
                        data: cluster,
                        message: "Cluster status updated successfully",
                        error: null
                    });
                })
                .catch((err) => {
                    if (!res.headersSent) {
                        next(err);
                    }
                });
        } catch (err) {
            next(err)
        }
    }
    static async postStatusOfVenue(req, res, next) {
        try {
            const { id, status } = req.query;
            if (!id || !status){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Required parameters missing",
                    error: null
                });
            }
            Venue.findOne({ where: { id: id } })
                .then(async (venue) => { // status _1  = true
                    if (!venue) {
                        return res.status(404).json({
                            success: false,
                            data: null,
                            message: "Venue not found",
                            error: null
                        });
                    }
                    venue.venue_status = status;

                    await OtherApiController.changeStatusWIthConditiion(req, res, next, id, status)
                    await venue.save();
                    
                    return res.status(200).json({
                        success: true,
                        data: venue,
                        message: "Venue status updated successfully",
                        error: null
                    });
                })
                .catch((err) => {
                    if (!res.headersSent) {
                        next(err);
                    }
                });
        } catch (err) {
            next(err)
        }
    }
    static async postStatusOfFacility(req, res, next) {
        try {
            const { id, status } = req.query;
            if (!id || !status){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Required parameters missing",
                    error: null
                });
            }
            Facility.findOne({ where: { id: id } })
                .then(async (facility) => {
                    if (!facility) {
                        return res.status(404).json({
                            success: false,
                            data: null,
                            message: "Facility not found",
                            error: null
                        })
                    }
                    facility.facility_status = status; 
                    facility?.venue_id  ? await OtherApiController.checkActiveStatus('venue',facility.venue_id,next) : null
                    await OtherApiController.getZonesByFacilityId(facility.id , status)
                    await facility.save();

                    return res.status(200).json({
                        success: true,
                        data: facility,
                        message: "Facility status updated successfully",
                    })
                })
                .catch((err) => {
                    if (!res.headersSent) {
                        next(err);
                    }
                });
        } catch (err) {
            if (res.headersSent) {
                // console.log('Error occurred after headers sent:', err?.message);
                return;
            }
            next(err)
        }
    }
    static async postStatusOfZone(req, res, next) {
        try {
            const { id, status } = req.query;
            if (!id || !status){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Required parameters missing",
                    error: null
                });
            }
            Zone.findOne({ where: { id: id } })
                .then(async (zone) => {
                    if (!zone) {
                        return res.status(404).json({
                            success: false,
                            data: null,
                            message: "Zone not found",
                            error: null
                        })
                    }
                    zone.zone_status = status;
                    if (zone?.venue_id) await OtherApiController.checkActiveStatus('venue', zone.venue_id, next)
                    if (zone?.facility_id) await OtherApiController.checkActiveStatus('facility', zone.facility_id, next)

                    await OtherApiController.updateSlotForZone(id,status)
                    await zone.save();

                    return res.status(200).json({
                        success: true,
                        data: zone,
                        message: "Zone status updated successfully",
                        error: null
                    })
                })
                .catch((err) => {
                    if (!res.headersSent) {
                        next(err);
                    }
                });
        } catch (err) {
            if (res.headersSent) {
                // console.log('Error occurred after headers sent:', err?.message);
                return;
            }
            next(err)
        }
    }
    static async checkActiveStatus(type, id ,next) {
        try {
            let model, statusField;
        
            switch(type) {
                case 'venue':
                    model = Venue;
                    statusField = 'venue_status';
                    break;
                case 'cluster':
                    model = Cluster; 
                    statusField = 'cluster_status';
                    break;
                case 'facility':
                    model = Facility;
                    statusField = 'facility_status';
                    break;
                case 'zone':
                    model = Zone;
                    statusField = 'zone_status';
                    break;
                default:
                    throw new Error('Invalid type specified');
            }
    
            const entity = await model.findOne({ where: { id } });
    
            if (!entity) {
                const error = new Error(`${type.charAt(0).toUpperCase() + type.slice(1)} not found`);
                error.statusCode = 404;
                throw error;
            }
    
            if (entity[statusField] == false) {
                const error = new Error(`${type.charAt(0).toUpperCase() + type.slice(1)} is already closed`);
                error.statusCode = 400;
                throw error;
            }
            return true;
        } catch (err) {
            next(err)
        }
    }

    static async updateBookingStatus(req,res,next){
        try {
            const { id, status  } = req.query;
            const  {  model  } = req.params

            if(!id || !status) {
                const missingParams = [];
                if(!id) missingParams.push('id');
                if(!status) missingParams.push('status');
                
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: `Required parameters missing: ${missingParams.join(', ')}`,
                    query: req.query,
                    error: null
                });
            }
            if(!model){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Model is required",
                    error: null
                })
            }
            let object = {
                // facility: { table: Facility, key: 'facility_status', key_2 :"facility_id" ,is_active: true },
                // zone: { table: Zone, key: 'zone_status' , key_2: 'zone_id', is_active: true},
                // cluster: { table: Cluster, key: 'cluster_status', key_2: 'cluster_id'  ,is_active: true },
                // venue: { table: Venue, key: 'venue_status' , key_2: 'venue_id', is_active: true},
                booking : {table : Booking, key : 'booking_status', key_2 : 'booking_id', is_active: false},
                slot: { table : vmsbSlots , key : 'slot_status', key_2 : 'slot_id' , is_active: false},
            }


            if(!object[model]){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Invalid model",
                    error: null
                })
            }

            let obj = object[model]
            if (obj.is_active && status == 'false') {
                let slotWhere = ` AND STR_TO_DATE(CONCAT(slot_from_date, ' ', slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')`;
                let [slotdata] =  await sequelize.query(
                    `select * from vmsb_slots 
                        WHERE ${obj.key_2} = ${id} ${slotWhere}`,{logging:true}
                );
                if (slotdata){
                    return res.status(400).json({
                        success: false,
                        data: null,
                        message: "Slot is booked till now",
                        error: null
                    })
                }
            }

           const {table,key} = object[model]
           // venue ;
            let document = await table.findOne({ where: { id: id } })
            if(!document){
                return res.status(200).json({
                    success: false,
                    data: null,
                    message: "Data not found",
                    error: null
                })
            }
            if (obj.is_active && status == 'true' ) {
               let document =  await sequelize.query(
                    `SELECT * FROM vmsb_slots WHERE ${obj.key_2} = ${id}`,
                    { type: sequelize.QueryTypes.SELECT }
                ) 
                if (document){
                    let [document_2] = await sequelize.query(
                        `SELECT 
                            (SELECT id, cluster_name from vms_clusters where id = ${document.cluster_id} AND cluster_status = 1),
                            (SELECT id, venue_name from vms_venues where id = ${document.venue_id} AND venue_status = 1),
                            (SELECT id, facility_name from vms_facilities where id = ${document.venue_id} AND facility_status = 1),
                            (SELECT id,zone_name from vms_zones where id = ${document.venue_id} AND zone_status = 1),
                        `,
                    )
                    if (document_2){
                        const { cluster_data, venue_data, facility_data, zone_data } = document_2;

                        if (cluster_data && venue_data && facility_data && zone_data) {
                            await sequelize.query(
                                `UPDATE vmsb_slots
                                    SET slot_status = 0
                                    WHERE ${obj.key_2} = ${id}`,
                                {
                                    logging: false
                                }
                            );
                        }
                    }
                }
            }
            // if status = "cancelled"
            // then add slot_capacity + 1
            // but check the key had that status already exists or not is that status is already canceled then couldn't add that capacity + 1
            if (document[key] == 'cancelled' && status == 'cancelled' && model == 'booking') {
                await vmsbSlots.update({
                    slot_capacity: Sequelize.literal('slot_capacity + 1')
                }, { where: { id: document.slot_id } })
            }
            document[key] = status
            await document.save()
            return res.status(200).json({
                success: true,
                data: document,
                message: "Status updated successfully",
                error: null
            })

        } catch(err){
            if (res.headersSent) {
                // console.log('Error occurred after headers sent:', err?.message);
                return;
            }
            next(err)
        }
    }
    static async UpdateBulkSlotStatus(req,res,next){
        try {
            const { ids, status } = req.body;
            
            // Validate required parameters
            if (!Array.isArray(ids) || ids.length === 0 || status === undefined) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Required parameters missing - ids array must not be empty and status is required", 
                    error: null
                });
            }

            // Directly update all matching slots using Op.in operator
            const [updatedCount] = await vmsbSlots.update(
                { slot_status: status },
                {
                    where: {
                        id: {
                            [Sequelize.Op.in]: ids // Use Op instead of sequelize.Op
                        }
                    }
                }
            );

            if (updatedCount === 0) {
                return res.status(404).json({
                    success: false,
                    data: null,
                    message: "No matching slots found",
                    error: null
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    updatedCount,
                    updatedIds: ids
                },
                message: "Slots updated successfully",
                error: null
            });

        } catch (err) {
            next(err);
        }
    }
    
    static async updateTheSLotStatus(req,res,next){
        try{
            const { id } = req.params;
            const { status } = req.query;

            let document = await vmsbSlots.findOne({ where: { id: id } })
            if(!document){
                return res.status(200).json({
                    success: false,
                    data: null,
                    message: "Data not found",
                    error: null
                })
            }
            document.slot_status = status
            await document.save()
            return res.status(200).json({
                success: true,
                data: document,
                message: "Status updated successfully",
                error: null
            })
        } catch (err){
            next(err)
        }
    }

    static async changeStatusWIthConditiion(req, res, next, venueId,status) {
        await sequelize.query(
            `UPDATE vms_facilities 
                SET facility_status = ${status}
                WHERE venue_id = ${venueId}`
        );

        // Update zone status
        await sequelize.query(
            `UPDATE vms_zones 
                SET zone_status = ${status}
                WHERE venue_id = ${venueId}`
        );

        // Update slot status
        await sequelize.query(
            `UPDATE vmsb_slots 
                SET slot_status = ${status}
                WHERE venue_id = ${venueId}`
        );
    }
    static async getZonesByFacilityId(id, status) {
        await sequelize.query(
            `UPDATE vms_zones 
                        SET zone_status = ${status}
                        WHERE facility_id = ${id}`
        );
         await sequelize.query(
            `UPDATE vmsb_slots 
                SET slot_status = ${status}
                WHERE facility_id = ${id}`
        );
    }

    static async updateSlotForZone(id, status) {
        await sequelize.query(
            `UPDATE vmsb_slots
                        SET slot_status = ${status}
                        WHERE zone_id = ${id}`
        );
    }


    static async updateZoneRelations(req, res, next, zone_id) {

        // add venue condition to check the profile
        // reutrn kradenge venue alredy closed
        const zone_data = await sequelize.query(`select * from vms_zone where id : ${zone_id})`).then((data) => data[0].toJSON())

        const venue_data = sequelize.query(`select * from vms_venues where id : ${zone_data.venue_id}) AND venue_status = 1`).then((data) => {
            return data[0].toJSON()
        })
        if (!venue_data) {
            return {success : false,
                message: "venue is not active",
                data: null,
                success: false,
                message: "venue is not active",
            }
        }

        const facility_data = await sequelize.query(`select * from vms_facilities where id : ${zone_data.facility_id})`).then((data) => data[0].toJSON())

        if (!facility_data) {
            return {success : false,
                message: "facility is not active`",
                data: null,
                success: false,
                message: "facility is not active",
            }
        }
        // await sequelize.query(
        //     `UPDATE vms_zones 
        //                 SET zone_status = 0
        //                 WHERE id = (${zone_id})`,
        //     {
        //         logging: false
        //     }
        // );

        await sequelize.query(
            `UPDATE vmsb_slots 
                SET slot_status = 0 
                WHERE facility_id = ${facility_id}`
        );

        return {
            success : true,
            message: "Status updated successfully",
            data: null,
            success: false,
            message: "Status updated successfully",
        }
    }
    static async downloadBooking (req,res,next){
        try {
            const { id } = req.params
        
            const booking = await Booking.findOne({ where: { id: id } })

            if (!booking.booking_invoice_url){
                
                // call the servive which cal the service to generate the invoice
                // and then return the invoice url
                 
               const saveStoreInvoice =  await function createInvoice (booking)  {
                
               }
                return res.download(booking.booking_invoice_url)
            } else  {
               return  res.download(booking.booking_invoice_url)
            }
        } catch(err){
            next(err)
        }
    }


    static async checkAndUpdate(req,res,next){
        try {
            const { booking_id ,remark } = req.query;
            const  {  model  } = req.params

            if(!booking_id ) {
                const missingParams = [];
                if(!booking_id) missingParams.push('booking_id');
                // if(!status) missingParams.push('status');
                
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: `Required parameters missing: ${missingParams.join(', ')}`,
                    query: req.query,
                    error: null
                });
            }
            if(!model){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Model is required",
                    error: null
                })
            }
            let object = {
               
                booking : {table : Booking, key : 'booking_status'},
               
            }

            const {table,key} = object[model]
            let document = await table.findOne({ where: { booking_id: booking_id } })

            if(!document){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Data not found",
                    error: null
                })
            }
            if (document[key] == 'Completed'){
                return res.status(200).json({
                    success: true,
                    data: document,
                    message: "Already Access Granted !",
                    error: null
                })
            }
            if (document[key] == 'Canceled'){
                return res.status(200).json({
                    success: false,
                    data: document,
                    message: "This booking has been cancelled",
                    error: null
                })
            }
            const deniedStatuses = ['Failed', 'Inprocess'];
            if (deniedStatuses.includes(document[key])) {
                return res.status(404).json({
                    success: false,
                    data: null,
                    message: "Access Denied!",
                    error: null
                })
            }

            document[key] = 'Completed'
            document.remark = remark || null
            await document.save()

            return res.status(200).json({
                success: true,
                data: document,
                message: "Access Granted !",
                error: null
            })

        } catch(err){
            next(err)
        }
    }
    static async checkAndUpdateForMobile(req,res,next){
        try {
            const { booking_id , remark, status } = req.query;
            const  {  model  } = req.params
    
            if(!booking_id ) {
                const missingParams = [];
                if(!booking_id) missingParams.push('booking_id');
                // if(!status) missingParams.push('status');
                
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: `Required parameters missing: ${missingParams.join(', ')}`,
                    query: req.query,
                    error: null
                });
            }
            if(!model){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Model is required",
                    error: null
                })
            }
            let object = {
               
                booking : {table : Booking, key : 'booking_status'},
               
            }
    
            const {table,key} = object[model]
            let document = await table.findOne({ where: { booking_id } })
    
            if(!document){
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Data not found",
                    error: null
                })
            }
            if (document[key] == 'Completed'){
                return res.status(200).json({
                    success: true,
                    data: document,
                    message: "Already Access Granted !",
                    error: null
                })
            }
            if (document[key] == 'Canceled'){
                return res.status(200).json({
                    success: false,
                    data: document,
                    message: "This booking has been cancelled",
                    error: null
                })
            }
            const deniedStatuses = ['Failed', 'Inprocess'];
            if (deniedStatuses.includes(document[key])) {
                return res.status(404).json({
                    success: false,
                    data: null,
                    message: "Access Denied!",
                    error: null
                })
            }
    
            document[key] = status
            document.remark = remark || null
            await document.save()
            return res.status(200).json({
                success: true,
                data: document,
                message: "Access Granted !",
                error: null
            })
        } catch(err){
            next(err)
        }
    }
        static async VThreeGetBookingDetails(req,res, next) {
        try {
            const { booking_id } = req.query;
            const user_id = req.user.id
            const bookingData = await Booking.findOne({ where: { booking_id },attributes  : ['id','booking_id','venue_id','slot_id'] })
            if (!bookingData) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Data not found",
                    error: null
                })
            }

            // Check if slot is in the past
            const [slotData] = await sequelize.query(
                `SELECT * FROM vmsb_slots s 
                WHERE s.id = :slot_id AND 
                STR_TO_DATE(CONCAT(s.slot_from_date, ' ', s.slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')`,
                {
                    replacements: { slot_id: bookingData.slot_id },
                    type: sequelize.QueryTypes.SELECT
                }
            );

            if (!slotData) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "This slot has already passed",
                    error: null
                });
            }

            if (req.user.level == UserRoles.USER) {
                return res.send({
                    message: "unauthorized permission",
                    data: null,
                    success: false,
                    error: null
                })
            } else if (req.user.level == UserRoles.VENUE_MANAGER) {
                let venueData = await Venue.findOne({where:{ id: bookingData.venue_id }, raw: true })
                if (!venueData) {
                    return res.send({
                        data: null,
                        error: null, 
                        message: "Venue not found",
                        success: false
                    })
                }
                if (
                    (venueData.created_by != null && venueData.created_by == user_id) ||
                    (venueData.assigned_to != null && venueData.assigned_to == user_id)
                ) {
                    // Authorized, proceed
                } else {
                    // Not authorized
                    return res.send({
                        data: null,
                        error: null,
                        message: "Your booking don't belong to this venue", 
                        success: false
                    });
                }
                
            }

            return res.status(200).json({
                success: true,
                data: bookingData,
                message: "Data found",
                error: null
            })
        } catch (err) {
            return next(err)
        }
    }
    /**
     * Retrieves detailed booking information with proper authorization and filtering
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object  
     * @param {Function} next - Express next middleware function
     */
    static async VThreeGetUserBookingDetails(req, res, next) {
        try {
            // 1. Authorization validation
            if (!req.user?.level || req.user.level === UserRoles.USER) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized access. Only venue managers and super admins can access this data.",
                    data: null,
                    error: { code: 403, message: "Forbidden" },
                    timestamp: new Date().toISOString()
                });
            }

            const { status, filter_type } = req.query;
            const page = Math.max(1, parseInt(req.query.page) || 1);
            const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
            const offset = (page - 1) * limit;

            // 3. Validate filters
            const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected', 'Verified'];
            const validFilterTypes = ['today', 'rejected', 'checkedIn'];

            if (status && !validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid booking status: ${status}`,
                    data: null,
                    error: { code: 400, message: "Bad Request" },
                    timestamp: new Date().toISOString()
                });
            }

            if (filter_type && !validFilterTypes.includes(filter_type)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid filter type: ${filter_type}`,
                    data: null,
                    error: { code: 400, message: "Bad Request" },
                    timestamp: new Date().toISOString()
                });
            }

            let whereClause = '1=1'; // Base where clause
            const queryParams = [];

            // 5. Handle venue manager restrictions
            if (req.user.level === UserRoles.VENUE_MANAGER) {
                const venueData = await Venue.findAll({
                    attributes: ['id'],
                    where: {
                        [Sequelize.Op.or]: [
                            { created_by: req.user.id },
                            { assigned_to: req.user.id }
                        ]
                    },
                    raw: true
                });

                if (!venueData || venueData.length === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "No venues found for this manager",
                        data: null,
                        error: { code: 404, message: "Not Found" },
                        timestamp: new Date().toISOString()
                    });
                }

                const venueIds = venueData.map(venue => venue.id);
                whereClause += ` AND b.venue_id IN (:venueIds)`;
                queryParams.push({ venueIds });
            }

            // Add status filter
            if (status) {
                whereClause += ` AND b.booking_status = :status`;
                queryParams.push({ status });
            }

            // Add filter type conditions
            if (filter_type) {
                switch (filter_type) {
                    case 'today':
                        whereClause += ` AND DATE(s.slot_from_date) = CURDATE() AND b.booking_status = :completedStatus`;
                        queryParams.push({ completedStatus: 'Completed' });
                        break;
                    case 'rejected':
                        whereClause += ` AND b.booking_status = :rejectedStatus`;
                        queryParams.push({ rejectedStatus: 'Rejected' });
                        break;
                    case 'checkedIn':
                        whereClause += ` AND b.booking_status = :verifiedStatus`;
                        queryParams.push({ verifiedStatus: 'Verified' });
                        break;
                }
            }

            // Merge all parameters
            const replacements = Object.assign({}, ...queryParams, { limit, offset });

            // Execute queries
            const [countResult, bookingData] = await Promise.all([
                sequelize.query(`
                    SELECT COUNT(DISTINCT b.id) as count
                    FROM vmsb_booking_details b
                    LEFT JOIN vmsb_slots s ON b.slot_id = s.id
                    WHERE ${whereClause}
                `, {
                    replacements,
                    type: sequelize.QueryTypes.SELECT,
                    logging: false
                }),

                sequelize.query(`
                    SELECT DISTINCT
                        b.id,
                        b.booking_id,
                        b.booking_status,
                        b.email_id,
                        v.venue_name,
                        f.facility_name,
                        s.slot_from_time,
                        s.slot_to_time,
                        s.slot_from_date,
                        u.name as user_name
                    FROM vmsb_booking_details b
                    LEFT JOIN vms_venues v ON b.venue_id = v.id
                    LEFT JOIN vms_facilities f ON b.facility_id = f.id
                    LEFT JOIN vms_zones z ON b.zone_id = z.id
                    LEFT JOIN vmsb_slots s ON b.slot_id = s.id
                    LEFT JOIN users u ON b.user_id = u.id
                    WHERE ${whereClause}
                    ORDER BY b.createdAt DESC
                    LIMIT :limit OFFSET :offset
                `, {
                    replacements,
                    type: sequelize.QueryTypes.SELECT,
                    logging: false
                })
            ]);

            const totalCount = countResult[0]?.count || 0;

            if (!bookingData || bookingData.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "No bookings found",
                    data: null,
                    error: { code: 404, message: "Not Found" },
                    timestamp: new Date().toISOString()
                });
            }

            const totalPages = Math.ceil(totalCount / limit);
            const hasNextPage = page < totalPages;
            const hasPreviousPage = page > 1;

            return res.status(200).json({
                success: true,
                error: null,
                message: "Data retrieved successfully",
                totalItems: totalCount,
                totalPages,
                currentPage: page,
                itemsPerPage: limit,
                hasNextPage,
                hasPrevPage: hasPreviousPage,
                data: bookingData
            });

        } catch (error) {
            return next(error);
        }
    }
    static async VThreeCheckAndUpdate(req, res, next) {
        try {
            const user_id = req.user.id
            const { booking_id, remark, status } = req.body;

            if (!status) {
                return res.status(400).json({
                    success: false,
                    message: "Status parameter is required",
                    data: null,
                    error: null
                });
            }
            if (!booking_id) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: `Required parameters missing: booking_id`,
                    error: null
                });
            }

            let document = await Booking.findOne({ where: { booking_id: booking_id } })

            if (!document) {
                return res.status(400).json({
                    success: false,
                    data: null,
                    message: "Booking Data not found",
                    error: null
                })
            }
            if (req.user.level == UserRoles.USER) {
                return res.send({
                    message: "unauthorized permission",
                    data: null,
                    success: false,
                    error: null
                })
            } else if (req.user.level == UserRoles.VENUE_MANAGER || req.user.level > UserRoles.USER) {
                let venueData = await Venue.findOne({ where: { id: document.venue_id }, raw: true })
                if (!venueData) {
                    return res.send({
                        data: null,
                        error: null,
                        message: "Venue not found",
                        success: false
                    })
                }
                if (
                    (venueData.created_by != null && venueData.created_by == user_id) ||
                    (venueData.assigned_to != null && venueData.assigned_to == user_id)
                ) {
                    // Authorized, proceed
                } else {
                    // Not authorized
                    return res.send({
                        data: null,
                        error: null,
                        message: "Your booking don't belong to this venue",
                        success: false
                    });
                }

            }

            const deniedStatuses = ['Failed', 'Inprocess'];
            if (deniedStatuses.includes(document.booking_status)) {
                return res.status(404).json({
                    success: false,
                    data: null,
                    message: "Access Denied!",
                    error: null
                })
            }

            document.booking_status = status
            document.remark = remark || null
            document.remark_by = user_id
            await document.save()

            let response_status = {
                "Completed": "Approved",
                "Rejected": "Rejected"
            }
            return res.status(200).json({
                success: true,
                data: document,
                message: `Booking ${response_status[status] || status} !`,
                error: null
            })

        } catch (err) {
            next(err)
        }
    }

    static async getHomeScreenData(req, res, next) {
        try {
            let [data] = await sequelize.query(
                `SELECT
                    COUNT(*) AS total_bookings,
                    COUNT(CASE WHEN createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN 1 END) AS total_bookings_growth,
                    COUNT(CASE WHEN booking_status = 'Completed' THEN 1 END) AS completed_bookings,
                    COUNT(CASE WHEN booking_status = 'Completed' AND createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN 1 END) AS completed_bookings_growth,
                    COUNT(CASE WHEN booking_status = 'Verified' THEN 1 END) AS verified_bookings,
                    COUNT(CASE WHEN booking_status = 'Verified' AND createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN 1 END) AS verified_bookings_growth,
                    COUNT(CASE WHEN booking_status = 'Pending' THEN 1 END) AS pending_bookings,
                    COUNT(CASE WHEN booking_status = 'Pending' AND createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN 1 END) AS pending_bookings_growth,
                    COUNT(CASE WHEN booking_status = 'Canceled' THEN 1 END) AS canceled_bookings,
                    COUNT(CASE WHEN booking_status = 'Canceled' AND createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN 1 END) AS canceled_bookings_growth,
                    COUNT(DISTINCT venue_id) AS total_active_venues,
                    COUNT(DISTINCT CASE WHEN createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) THEN venue_id END) AS active_venues_growth
                FROM
                    vmsb_booking_details
                WHERE
                    booking_status IN ('Completed', 'Pending', 'Verified', 'Canceled')
                    AND is_deleted = '0';
                `, {
                type: sequelize.QueryTypes.SELECT
            }
            )
            return res.send({ data, success: true, message: null, error: null })

        } catch (err) {
            next(err)
        }
    }
}

//  const getAllVenue = async (req,res) => {

//     try{
//         const allvenuedetails = await Venue.findAll();
//         if(!allvenuedetails){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

//         res.status(200).json({ message: i18next.t('statusgetAllData') , data : allvenuedetails });
        
//     } catch (error){
        
//         res.status(500).json({ error: error.message });
//     }

// }

// export default getAllVenue;





// const getAllVenue =  async (res) => {
    
//     try {
//         const allvenuedetails = await Venue.findAll();
//         if(!allvenuedetails){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

//         res.status(200).json({ message: i18next.t('checkapimsgstatus') , data : allvenuedetails });
//     } catch (error){
//         res.status(500).json({ error:error.message});
//     }
// };

// export default getAllVenue;


/**
 *  Title : get all zones
 *   Description :- get all zones 
 * 
 */



// export const getAllZone = async (res,req,next) => {

//     try{
//         const allvenuedetails = await venue.findAll();
//         if(!allvenuedetails){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

//         res.status(200).json({ message: i18next.t('statusgetAllData') , data : allvenuedetails.json() });
        
//     }catch(error){
//         res.status(500).json({ error:error.message});
//     }

// }

// export default getAllZone;

/**
 *  Title : get all facilities
 *   Description :- get all facilities 
 * 
 */


// export const getAllFacilities = async (res,req,next) => {

//     try{
//         const allvenuedetails = await venue.findAll();
//         if(!allvenuedetails){ return res.status(404).json({message : i18next.t('checkapimsgnotfoundstatus') })}

//         res.status(200).json({ message: i18next.t('statusgetAllData') , data : allvenuedetails.json() });
        
//     }catch(error){
//         res.status(500).json({ error:error.message});
//     }

// }


