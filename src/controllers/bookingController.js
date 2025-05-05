import Sequelize from 'sequelize';
import sequelize from "../config/database.js";
import vmsbBookings from "../models/Bookings/vmsbBookings.js";
import vmsbSlots from '../models/Slots/vmsbSlots.js';
// import QRService from '../../pkg/qr_gen/generate_qr.js';
import { checkAgeLimit } from '../utils/commonUtils.js';
import {HDFCSmartPayService} from '../service/HDFCSmartPay.service.js';
import SlotsController from './SlotsController.js';

const helpLineNumber = '+91 06512400740'
const helpLineEmail = 'info@jharkhandsports.in'

const hdfcService = new HDFCSmartPayService();

export const bookingController = {
    createBooking: async (req, res, next) => {
        const transaction = await sequelize.transaction();
        try {
            const CU = req.user;
            const {
                sport_id,
                venue_id,
                slot_id,
                payment_plateform_type,
                total_amount,
                subscription_plan,
                date_of_booking,
                applied_discount,
                discount_amount
            } = req.body;

            const [facility_type] = await sequelize.query(`select facility_type from vms_facilities where id = :id`, {
                replacements: { id: sport_id },
                type: Sequelize.QueryTypes.SELECT,
                logging: false,
            });

            const [existingBooking] = await sequelize.query(
                "SELECT vbd.booking_time, vbd.applied_discount, vbd.total_ammount, sp.* FROM vmsb_booking_details vbd LEFT JOIN vmsb_subscription_plans sp ON vbd.subscription_plan = sp.id WHERE vbd.subscription_plan = :subscription_plan AND vbd.booking_time <= :date_of_booking AND vbd.user_id = :user_id",
                {
                    replacements: {
                        subscription_plan: subscription_plan,
                        date_of_booking: date_of_booking,
                        user_id: CU.id,
                    },
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false,
                }
            );

            let isPlanExpired = false;

            if (existingBooking && Number(existingBooking.total_ammount) === 0) {
                isPlanExpired = bookingController.checkBookingExpiry(
                    existingBooking.booking_time,
                    existingBooking.duration_months
                );
            }

            if (isPlanExpired && discount_amount == 0 && existingBooking) {
                await transaction.rollback();
                return res.send({
                    status: false,
                    success: false,
                    data: null,
                    error: "You already have a free plan for this duration.",
                    message: "You already have a free plan for this duration.",
                });
            }

            if (!subscription_plan) {
                await transaction.rollback();
                return res.json({ error: "Subscription plan is not selected" });
            }

            // Validate required fields
            if (!sport_id || !venue_id || !slot_id) {
                await transaction.rollback();
                return res.status(400).json({
                    status: false,
                    data: null,
                    success: false,
                    error: "Missing required fields", // Set error to a string on erro
                    message: "Missing required fields"
                });
            }
            let slot = await vmsbSlots.findOne({ where: { id: slot_id } });
            if (!slot) {
                await transaction.rollback();
                return res.status(400).json({
                    status: false,
                    success: false,
                    data: null,
                    error: "Slot not found",
                    message: "Slot not found"
                });
            }

            if (slot.slot_capacity == 0) {
                await transaction.rollback();
                return res.status(400).json({
                    status: false,
                    success: false,
                    data: null,
                    error: "The slot is currently full",
                    message: "The slot is currently full"
                });
            }

            // ========================================
            // UPDATED VALIDATION LOGIC - Check if user already has a booking for this slot
            // ========================================
            const [userBooking] = await sequelize.query(
                `SELECT 
                bd.id,
                bd.booking_status,
                bd.updatedAt,
                sp.duration_months,
                bd.booking_time AS order_date,
                -- Calculate subscription end date
                DATE_ADD(DATE(bd.booking_time), INTERVAL sp.duration_months MONTH) AS subscription_end_date,
                -- User details
                u.id AS user_id,
                u.name AS user_name,
                -- Slot info (optional)
                vs.slot_from_time,
                vs.id as slot_id,
                vs.slot_to_time
            FROM vmsb_booking_details bd
            LEFT JOIN vmsb_subscription_plans sp ON sp.id = bd.subscription_plan
            LEFT JOIN vmsb_orders o ON o.booking_id = bd.id AND o.status = 'CHARGED'
            LEFT JOIN users u ON u.id = bd.user_id
            LEFT JOIN vmsb_slots vs ON vs.id = bd.slot_id and vs.is_status = 1

            WHERE
                bd.user_id = :user_id
                AND bd.slot_id = :slot_id
                AND bd.is_status = 1
                AND bd.booking_status = 'Completed'
                AND :booking_date BETWEEN DATE(bd.booking_time) 
                AND DATE_ADD(DATE(bd.booking_time), INTERVAL sp.duration_months MONTH)
            -- Get the MOST RECENT subscription (latest order_date)
            ORDER BY bd.booking_time DESC
            LIMIT 1`,
                {
                    replacements: {
                        user_id: CU.id,
                        slot_id: slot_id,
                        booking_date: date_of_booking
                    },
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );

            if (userBooking) {
                await transaction.rollback();
                let errorMessage = "User has already booked this slot";
                if (userBooking.booking_status === 'Completed' && userBooking.duration_months) {
                    errorMessage = "You have an active subscription that includes this slot";
                } else if (userBooking.booking_status !== 'Completed') {
                    errorMessage = "You have a pending booking for this slot today";
                }

                let subscriptionDetails = null;
                if (userBooking.booking_status === 'Completed' && userBooking.subscription_end_date) {
                    const endDate = userBooking.subscription_end_date;
                    const formattedDate = new Date(endDate).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                    }); // e.g., 25 Feb 2026

                    errorMessage = `You already have an active subscription for this slot until ${formattedDate}`;
                    subscriptionDetails = {
                        ends_on: endDate,
                        formatted: formattedDate,
                        user: {
                            id: userBooking.user_id,
                            name: userBooking.user_name,
                        },
                        slot_time: `${userBooking.slot_from_time} - ${userBooking.slot_to_time}`
                    };
                }

                // Return response with all details
                return res.status(400).json({
                    status: false,
                    success: false,
                    data: null,
                    error: errorMessage,
                    message: errorMessage,
                    subscription_details: subscriptionDetails
                });
            }
            // ========================================
            // END OF UPDATED VALIDATION LOGIC
            // ========================================

            let [user] = await sequelize.query(
                ` select * from users where id = :id limit 1 `,
                { replacements: { id: CU.id }, type: Sequelize.QueryTypes.SELECT, logging: false }
            )
            if (!user) {
                await transaction.rollback();
                return res.status(400).json({
                    status: false,
                    success: false,
                    data: null,
                    error: "User not found",
                    message: "User not found"
                })
            }

            let [venue] = await sequelize.query(
                `select * from vms_venues where id = :id AND venue_status = 1`,
                { replacements: { id: venue_id }, type: Sequelize.QueryTypes.SELECT, logging: false }
            )
            if (!venue) {
                await transaction.rollback();
                return res.status(400).json({
                    status: false,
                    success: false,
                    data: null,
                    error: "Venue not found",
                    message: "Venue not found"
                })
            }
            let [zone] = await sequelize.query(
                `select * from vms_zones where id = :id AND zone_status = 1 limit 1`,
                { replacements: { id: slot.zone_id }, type: Sequelize.QueryTypes.SELECT, logging: false }
            )
            if (!zone) {
                await transaction.rollback();
                return res.status(400).json({
                    status: false,
                    success: false,
                    data: null,
                    error: "Zone not found",
                    message: "Zone not found"
                })
            }
            let [sport] = await sequelize.query(
                `select * from vms_facilities where id = :id limit 1`,
                { replacements: { id: sport_id }, type: Sequelize.QueryTypes.SELECT, logging: false }
            )

            if (!sport) {
                await transaction.rollback();
                return res.status(400).json({
                    status: false,
                    success: false,
                    data: null,
                    error: "Sport not found",
                    message: "Sport not found"
                })
            }

            const [individualProfile] = await sequelize.query(`select dob from indivisul_profiles where user_id = :id`, {
                replacements: { id: user.id }, type: Sequelize.QueryTypes.SELECT,
            })

            if (individualProfile?.dob) {
                const response_obj = checkAgeLimit(
                    individualProfile?.dob,
                    sport?.facility_name
                );
                if (response_obj.restricted) {
                    await transaction.rollback();
                    return res.send(response_obj);
                }
            }
            // Check if slot exists and is available
            // const existingSlot = await vmsbBookings.findOne({
            //     where: {
            //         id: slot_id,
            //         booking_status: {
            //             [Sequelize.Op.in]: ['Pending', 'Completed']
            //         },
            //         is_status: '1'
            //     }
            // });

            // if (existingSlot) {
            //     return res.status(400).json({
            //         status: false,
            //         data: null,
            //         message: "Slot is already booked",
            //         error: "Slot is already booked"
            //     });
            // }
            const bookingData = {
                sport_id: facility_type.facility_type,
                venue_id,
                slot_id,
                user_id: CU.id,
                payment_id: null,
                email_id: user.email,
                contact_no: individualProfile?.mobile,
                address: venue.venue_address,
                pincode: venue.pincode,
                location: venue.location,
                lat: venue.coordinates?.[0],
                lang: venue.coordinates?.[1],
                total_ammount: total_amount,
                booking_status: total_amount == 0 ? "Completed" : 'Pending',
                is_deleted: '0',
                is_status: 1,
                booking_time: date_of_booking,
                // slot_id: slot_id,
                slot_created_by: slot.slot_created_by,
                slot_name: slot.slot_name,
                cluster_id: slot.cluster_id,
                zone_id: slot.zone_id,
                facility_id: slot.facility_id,
                slot_to_date: slot.slot_to_date,
                slot_from_date: slot.slot_from_date,
                slot_to_time: slot.slot_to_time,
                slot_from_time: slot.slot_from_time,
                slot_duration_time: slot.slot_duration_time,
                slot_duration_time_type: slot.slot_duration_time_type,
                slot_status: slot.slot_status,
                total_slot: slot.total_slot,
                payment_plateform_type,
                subscription_plan: subscription_plan,
                applied_discount: applied_discount || 0,
                discount_amount: discount_amount || 0,
            };
            let booking = await vmsbBookings.create(bookingData, { transaction });
            const bookingId = `JH${booking.id}${user.first_name ? user.first_name.toUpperCase().replace(/\s+/g, '') : ''}`;

            if (total_amount == 0) {
                // decrement the slot capacity
                // and update the master slot capacity
                await vmsbSlots.decrement("slot_capacity", {
                    by: 1,
                    where: {
                        id: slot_id,
                        slot_capacity: { [Sequelize.Op.gt]: 0 }
                    },
                    transaction
                });

                const [slotData] = await sequelize.query(
                    `select * from vmsb_slots where id = :slotId limit 1;`,
                    {
                        replacements: { slotId: slot_id },
                        type: Sequelize.QueryTypes.SELECT,
                    }
                );

                if (!slotData) {
                    await transaction.rollback();
                    return res.send({ error: 'Slot not found', success: false });
                }
                let object = await SlotsController.updateMasterSlotCapacity(slot.slot_master_id, slot_id);
                if (object.success == false) {
                    await transaction.rollback();
                    return res.send({ error: object.error || 'Unable to decrement slot capacity.', success: false });
                }
            }

            // if (slot.slot_capacity <= 0){

            // }
            // const getFormattedFullName = (firstName, middleName, lastName) => {
            //     // Convert null/undefined to empty string and trim whitespace
            //     firstName = (firstName || '').trim();
            //     middleName = (middleName || '').trim();
            //     lastName = (lastName || '').trim();

            //     // Combine parts with single space, filter out empty strings
            //     return [firstName, middleName, lastName]
            //         .filter(part => part.length > 0)
            //         .join(' ')
            //         .replace(/\s+/g, ' '); // Replace multiple spaces with single space
            // };

            // let qrCode = await QRService.generateQRCodeToFile({
            //     venue_id: venue.id,
            //     booking_id: bookingId,
            //     id: booking.id,
            //     user_id: user.id,
            //     email_id: user.email,
            //     full_name: getFormattedFullName(user.first_name, user.middle_name, user.last_name)
            // });
            // if (qrCode.success){
            //     booking.qr_code_link = qrCode.fileUrl;
            // }
            booking.booking_id = bookingId;
            await booking.save({ transaction });
            req.params.id = booking.id;
            await transaction.commit();
            const finalBooking = await bookingController.getBooking(req, res, next);
            return finalBooking
            // return res.status(201).json({
            //     status: true,
            //     message: "Booking created successfully",
            //     data: booking,
            //     error: null // Set error to null on success
            // });

        } catch (error) {
            await transaction.rollback(); // rollback transaction on error
            console.error('Error in createBooking:', error);
            return next(error);
        }
    }
    ,
    getBookings: async (req, res, next) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;
            const { status, venue_id, sport_id, e_date, f_date, t_date, booking_id, search } = req.query;
            
            let whereConditions = ['b.is_status = 1'];
            const replacements = { limit, offset };
            
            if (req?.user?.id) {
                whereConditions.push('b.user_id = :user_id');
                replacements.user_id = req.user.id;
            }
            
            if(booking_id){
                whereConditions.push('b.booking_id = :booking_id');
                replacements.booking_id = booking_id;
            }
            if (status) {
                whereConditions.push('b.booking_status = :status');
                replacements.status = status;
            }
            
            if (venue_id) {
                whereConditions.push('b.venue_id = :venue_id');
                replacements.venue_id = venue_id;
            }

            if (search) {
                whereConditions.push('v.venue_name LIKE :search');
                replacements.search = `%${search}%`;
            }
            
            if (sport_id) {
                whereConditions.push('b.sport_id = :sport_id');
                replacements.sport_id = sport_id;
            }
            
            if (f_date && t_date) {
                whereConditions.push('b.slot_from_date BETWEEN :f_date AND :t_date');
                replacements.f_date = f_date;
                replacements.t_date = t_date;
            } else if (f_date) {
                whereConditions.push('b.slot_from_date >= :f_date');
                replacements.f_date = f_date;
            } else if (t_date) {
                whereConditions.push('b.slot_to_date <= :t_date');
                replacements.t_date = t_date;
            }
            
            if (e_date) {
                whereConditions.push('b.slot_from_date = :e_date');
                replacements.e_date = e_date;
            }
            
            whereConditions.push(`STR_TO_DATE(CONCAT(b.slot_from_date, ' ', b.slot_from_time), '%Y-%m-%d %h:%i %p') > CONVERT_TZ(NOW(), 'UTC', '+05:30')`)
            const whereClause = whereConditions.join(' AND ');
            
            const [countResult] = await sequelize.query(
                `SELECT COUNT(*) as total 
                FROM vmsb_booking_details b
                LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
                WHERE ${whereClause}`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );
            
            let bookings = await sequelize.query(
                `SELECT 
                    b.*,
                    CASE 
                        WHEN v.id IS NOT NULL THEN JSON_OBJECT(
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
                        )
                        ELSE JSON_OBJECT()
                    END as venue,
                    CASE 
                        WHEN s.sport_id IS NOT NULL THEN JSON_OBJECT(
                            'id', s.sport_id,
                            'sport_name', s.sport_name
                        )
                        ELSE JSON_OBJECT()
                    END as sport,
                    CASE 
                        WHEN z.id IS NOT NULL THEN JSON_OBJECT(
                            'id', z.id,
                            'zone_name', z.zone_name
                        )
                        ELSE JSON_OBJECT()
                    END as zone,
                    CASE 
                        WHEN u.id IS NOT NULL THEN JSON_OBJECT(
                            'id', u.id,
                            'name', u.name,
                            'email', u.email,
                            'first_name', u.first_name,
                            'middle_name', u.middle_name,
                            'last_name', u.last_name
                        )
                        ELSE JSON_OBJECT()
                    END as user,
                    CASE 
                        WHEN ui.id IS NOT NULL THEN JSON_OBJECT(
                            'id', ui.id,
                            'userid', ui.user_id,
                            'doc_file', ui.doc_file
                        )
                        ELSE JSON_OBJECT()
                    END as indivisul_doc
                FROM vmsb_booking_details b
                LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
                LEFT JOIN vms_zones z ON z.id = b.zone_id AND z.zone_status = 1
                LEFT JOIN ref_sports_name s ON s.sport_id = b.sport_id
                LEFT JOIN indivisul_docs ui on ui.doc_name = 'profile_image' AND ui.user_id = b.user_id
                LEFT JOIN users u ON u.id = b.user_id
                WHERE ${whereClause}
                ORDER BY b.createdAt DESC
                LIMIT :limit OFFSET :offset`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );
            
            bookings.map((obj)=>{
                if (obj?.indivisul_doc?.doc_file) {
                    obj.indivisul_doc.doc_file = process.env.BASE_URL + obj.indivisul_doc.doc_file;
                } else {
                    obj.indivisul_doc = {
                        id: null,
                        userid:  obj?.user?.id || null, 
                        doc_file: process.env.APP_URL + '/private/profile/images.png'
                    };
                }
            })
            const count = countResult.total;
            const totalPages = Math.ceil(count / limit);
            const hasNextPage = page < totalPages;
            const hasPrevPage = page > 1;
            
            return res.status(200).json({
                error: null,
                status: true,
                message: "Bookings retrieved successfully",
                data: bookings,
                currentPage: page,
                totalPages: totalPages,
                totalItems: count,
                itemsPerPage: limit,
                hasNextPage: hasNextPage,
                hasPrevPage: hasPrevPage
            });
        } catch (error) {
            return next(error);
        }
    },
    getMyBookings  : async (req, res, next) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;
            const { status, venue_id, sport_id, e_date, f_date, t_date, booking_id, search } = req.query;
            
            let whereConditions = [
                'b.is_status = 1',
                'b.booking_status IN ("Completed", "Verified", "Canceled", "Failed")',
                // 'b.payment_id IS NOT NULL'
            ];
            const replacements = { limit, offset };
            
            if (req?.user?.id) {
                whereConditions.push('b.user_id = :user_id');
                replacements.user_id = req.user.id;
            }
            
            if(booking_id){
                whereConditions.push('b.booking_id = :booking_id');
                replacements.booking_id = booking_id;
            }
            if (status) {
                whereConditions.push('b.booking_status = :status');
                replacements.status = status;
            }
            
            if (venue_id) {
                whereConditions.push('b.venue_id = :venue_id');
                replacements.venue_id = venue_id;
            }

            if (search) {
                whereConditions.push('v.venue_name LIKE :search');
                replacements.search = `%${search}%`;
            }
            
            if (sport_id) {
                whereConditions.push('b.sport_id = :sport_id');
                replacements.sport_id = sport_id;
            }
            
            if (f_date && t_date) {
                whereConditions.push('b.slot_from_date BETWEEN :f_date AND :t_date');
                replacements.f_date = f_date;
                replacements.t_date = t_date;
            } else if (f_date) {
                whereConditions.push('b.slot_from_date >= :f_date');
                replacements.f_date = f_date;
            } else if (t_date) {
                whereConditions.push('b.slot_to_date <= :t_date');
                replacements.t_date = t_date;
            }
            
            if (e_date) {
                whereConditions.push('b.slot_from_date = :e_date');
                replacements.e_date = e_date;
            }
            
            const whereClause = whereConditions.join(' AND ');
            
            const [countResult] = await sequelize.query(
                `SELECT COUNT(*) as total 
                    FROM vmsb_booking_details b
                    LEFT JOIN vms_venues v ON v.id = b.venue_id
                    INNER JOIN vmsb_subscription_plans sp ON sp.id = b.subscription_plan
                WHERE ${whereClause}`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );
            
            let bookings = await sequelize.query(
                `SELECT 
                    b.*,
                    CONCAT(sp.duration_months, ' Month', IF(sp.duration_months > 1, 's', '')) AS plan_duration,
                    CASE 
                        WHEN v.id IS NOT NULL THEN JSON_OBJECT(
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
                        )
                        ELSE JSON_OBJECT()
                    END as venue,
                    CASE 
                        WHEN s.sport_id IS NOT NULL THEN JSON_OBJECT(
                            'id', s.sport_id,
                            'sport_name', s.sport_name
                        )
                        ELSE JSON_OBJECT()
                    END as sport,
                    CASE 
                        WHEN z.id IS NOT NULL THEN JSON_OBJECT(
                            'id', z.id,
                            'zone_name', z.zone_name
                        )
                        ELSE JSON_OBJECT()
                    END as zone,
                    CASE 
                        WHEN u.id IS NOT NULL THEN JSON_OBJECT(
                            'id', u.id,
                            'name', u.name,
                            'email', u.email,
                            'first_name', u.first_name,
                            'middle_name', u.middle_name,
                            'last_name', u.last_name,
                            'mobile', rf.mobile
                        )
                        ELSE JSON_OBJECT()
                    END as user,
                    CASE 
                        WHEN ui.id IS NOT NULL THEN JSON_OBJECT(
                            'id', ui.id,
                            'userid', ui.user_id,
                            'doc_file', ui.doc_file
                        )
                        ELSE JSON_OBJECT()
                    END as indivisul_doc
                FROM vmsb_booking_details b
                LEFT JOIN vms_venues v ON v.id = b.venue_id
                LEFT JOIN vms_zones z ON z.id = b.zone_id
                LEFT JOIN ref_sports_name s ON s.sport_id = b.sport_id
                LEFT JOIN indivisul_docs ui on ui.doc_name = 'profile_image' AND ui.user_id = b.user_id
                INNER JOIN vmsb_subscription_plans sp ON sp.id = b.subscription_plan
                LEFT JOIN users u ON u.id = b.user_id
                LEFT JOIN registration_process_datas rf ON rf.id = u.registration_id
                WHERE ${whereClause}
                ORDER BY b.createdAt DESC
                LIMIT :limit OFFSET :offset`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );

            bookings.map(booking => {
                if (booking?.indivisul_doc?.doc_file) {
                    booking.indivisul_doc.doc_file = process.env.BASE_URL + booking.indivisul_doc.doc_file;
                } else {
                    booking.indivisul_doc = {
                        id: null,
                        userid: booking?.user?.id || null,
                        doc_file: process.env.APP_URL + '/private/profile/images.png'
                    };
                }
                return booking;
            });
            
            const count = countResult.total;
            const totalPages = Math.ceil(count / limit);
            const hasNextPage = page < totalPages;
            const hasPrevPage = page > 1;
            
            return res.status(200).json({
                error: null,
                status: true,
                message: "Bookings retrieved successfully",
                data: bookings,
                currentPage: page,
                totalPages: totalPages,
                totalItems: count,
                itemsPerPage: limit,
                hasNextPage: hasNextPage,
                hasPrevPage: hasPrevPage
            });
        } catch (error) {
            return next(error);
        }
    },
    getBooking: async (req, res, next,transaction=null) => {
        try {
            const [ORDER] = await sequelize.query(`SELECT * FROM vmsb_orders WHERE booking_id = :booking_id`, {
                replacements: { booking_id: req.params.id },
                type: Sequelize.QueryTypes.SELECT,
            })
            if((ORDER && ORDER?.status !== 'CAPTURED')){
                // console.log(ORDER,"order details---");
                const result = await hdfcService.updateOrderAndBookingStatus(ORDER)
                if(result.success){
                    ORDER.status = result.status
                }
            }
            const [booking] = await sequelize.query(`
                SELECT 
                    b.*,
                    O.status as payment_status,
                    CASE 
                        WHEN v.id IS NOT NULL THEN JSON_OBJECT(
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
                            'assigned_to', v.assigned_to,
                            'venue_manager_email', ${helpLineEmail ? `'${helpLineEmail}'` : 'a.name'},
                            'venue_manager_helpline', ${helpLineNumber ? `'${helpLineNumber}'` : 'a.phone'}
                        )
                        ELSE JSON_OBJECT()
                    END as venue,
                    JSON_OBJECT(
                        'id', u.id,
                        'first_name', u.first_name,
                        'last_name', u.last_name,
                        'email', u.email,
                        'mobile', rf.mobile,
                        'player_type', ip.athlete_level
                    ) as user,
                    JSON_OBJECT(
                        'id', s.sport_id,
                        'sport_name', s.sport_name
                    ) as sport,
                    JSON_OBJECT(
                        'id', z.id,
                        'zone_name', z.zone_name
                    ) as zone,
                    JSON_OBJECT(
                        'id', ui.id,
                        'userid', ui.user_id,
                        'doc_file', ui.doc_file
                    ) as indivisul_doc
                FROM vmsb_booking_details b
                LEFT JOIN indivisul_docs ui on ui.doc_name = 'profile_image' AND ui.user_id = b.user_id
                LEFT JOIN vms_venues v ON v.id = b.venue_id
                LEFT JOIN vms_zones z ON z.id = b.zone_id
                LEFT JOIN vmsb_orders O ON O.booking_id = b.id
                LEFT JOIN admins a on a.id = v.assigned_to
                LEFT JOIN vms_facilities f ON f.id = b.facility_id
                LEFT JOIN ref_sports_name s ON s.sport_id = b.sport_id
                LEFT JOIN users u ON u.id = b.user_id
                LEFT JOIN indivisul_profiles ip ON b.user_id = ip.user_id
                LEFT JOIN vmsb_discounts vd ON ip.player_type = vd.id
                LEFT JOIN registration_process_datas rf ON rf.id = u.registration_id
                WHERE b.id = :id AND b.is_status = 1
                LIMIT 1
            `, {
                replacements: { id: req.params.id },
                type: Sequelize.QueryTypes.SELECT,
                logging: false,
                // transaction: transaction
            });

            if (!booking) {
                return res.status(404).json({
                    status: false,
                    error: "Booking not found",
                    message: "Booking not found",
                    data: null
                });
            }
            if (booking?.indivisul_doc?.doc_file) {
                booking.indivisul_doc.doc_file = process.env.BASE_URL + booking.indivisul_doc.doc_file;
            } else {
                booking.indivisul_doc = {
                    id: null,
                    userid:  booking?.user?.id || null, 
                    doc_file: process.env.APP_URL + '/private/profile/images.png'
                };
            }
            if (booking.payment_status) {
                const correctedStatusMap = {
                    // Proper backend keys (use these in production)
                    "CHARGED": "Successful",
                    "AUTHORIZED": "Authorized",
                    "NEW": "Pending",
                    "PENDING_VBV": "3D Secure Required",
                    "JUSPAY_DECLINED": "Declined",
                    "AUTHENTICATION_FAILED": "Authentication Failed",
                    "AUTHORIZATION_FAILED": "Failed",
                    "AUTHORIZING": "Processing",
                    "VOIDED": "Voided",
                    "AUTO_REFUNDED": "Auto Refunded"
                };
                booking.payment_status = correctedStatusMap[booking.payment_status]
            }
            
            const [subscription_details] = await sequelize.query(`SELECT id, name, duration_months, price, facility_id from vmsb_subscription_plans where id = :id`, {
                replacements: {id: booking?.subscription_plan},
                type: Sequelize.QueryTypes.SELECT,
            })

            const addMonths = (date, months) => {
                if (!date || !months) return null;
                const d = new Date(date);
                if (isNaN(d)) return null;
                d.setMonth(d.getMonth() + Number(months));
                return d.toISOString();
            };

            booking.booking_end_time = addMonths(
                booking?.booking_time,
                subscription_details?.duration_months
            );
            booking.subscription_plan = subscription_details;

            return res.status(200).json({
                status: true,
                error: null,
                message: "Booking retrieved successfully",
                data: booking
            });
        } catch (error) {
            console.error('Error in getBooking:', error);
            return next(error);
        }
    },
    exportBooking: async (req, res, next) => {
        try {
            const bookingId = req.params.id;
            const booking = await vmsbBookings.findOne({
                where: { id: bookingId, is_status : '1' }
            })
                            
        } catch (error) {
            return next(error);
        }
    },
    getBookingsFA: async (req, res, next) => {
        try {

            // Get pagination parameters from query, set defaults if not provided
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;
            const {search, status, venue_id, sport_id, e_date, f_date, t_date,zone_id,subscription,player_type} = req.query;
            // Build where conditions
            let whereConditions = ['b.is_status = 1'];
            let countJoin = ""; // <-- dynamically add joins for count query
            
            const replacements = { limit, offset };            
            // Add status filter
            
            let orderByColumn = "createdAt";
            if(req.query.page && req.query.limit){
                orderByColumn = "booking_time"
            }

            
            if (status) {
                whereConditions.push('b.booking_status = :status');
                replacements.status = status;
            }
            
            // Add venue filter
            if (venue_id) {
                whereConditions.push('b.venue_id = :venue_id');
                replacements.venue_id = venue_id;
            }
            
            // Add sport filter
            if (sport_id) {
                whereConditions.push('b.sport_id = :sport_id');
                replacements.sport_id = sport_id;
            }
            if(zone_id){
                whereConditions.push('b.zone_id = :zone_id');
                replacements.zone_id = zone_id;
            }
            if (search){
                whereConditions.push('b.booking_id LIKE :search');
                replacements.search = `%${search}%`;
            }
            if(subscription){
                whereConditions.push('sp.duration_months = :subscription');
                replacements.subscription = subscription;
            }
            if (player_type) {
                // Add filter
                whereConditions.push('up.athlete_level = :player_type');
                replacements.player_type = player_type;

                // Add join for count
                countJoin += ' LEFT JOIN indivisul_profiles up ON up.user_id = b.user_id ';
            }
            
            // Add date range filters
            // if (f_date && t_date) {
            //     whereConditions.push('b.slot_from_date BETWEEN :f_date AND :t_date');
            //     replacements.f_date = f_date;
            //     replacements.t_date = t_date;
            // } else if (f_date) {
            //     whereConditions.push('b.slot_from_date >= :f_date');
            //     replacements.f_date = f_date;
            // } else if (t_date) {
            //     whereConditions.push('b.slot_to_date <= :t_date');
            //     replacements.t_date = t_date;
            // }
            
            // // Add specific date filter
            // if (e_date) {
            //     whereConditions.push('b.slot_from_date = :e_date');
            //     replacements.e_date = e_date;
            // }
            let order = "DESC"; 
            
            if (f_date) {
                whereConditions.push("b.booking_time >= :f_date");
                replacements.f_date = f_date;
                order = "ASC"
            }

            let orderQuery = `ORDER BY b.${orderByColumn} ${order}`            

            const whereClause = whereConditions.join(' AND ');
            
            // Get total count for pagination
            const [countResult] = await sequelize.query(
                `SELECT COUNT(*) as total FROM vmsb_booking_details b
                LEFT JOIN vmsb_subscription_plans sp ON sp.id = b.subscription_plan
                ${countJoin} WHERE ${whereClause}`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );
            
            // Get bookings with venue and sport details
            let bookings = await sequelize.query(
                `SELECT 
                    b.*,
                    DATE_ADD(b.booking_time, INTERVAL sp.duration_months MONTH) as booking_end_time,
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
                    JSON_OBJECT(
                        'id', booking_sport.sport_id,
                        'sport_name', booking_sport.sport_name
                    ) AS sport,
                    JSON_OBJECT(
                        'id', z.id,
                        'zone_name', z.zone_name
                    ) AS zone,
                    JSON_OBJECT(
                        'id', u.id,
                        'name', u.name,
                        'mobile', rf.mobile,
                        'player_type', up.athlete_level
                    ) AS user,
                    JSON_OBJECT(
                        'id', ui.id,
                        'userid', ui.user_id,
                        'doc_file', ui.doc_file
                    ) AS indivisul_doc,
                    JSON_OBJECT(
                        'id', sp.id,
                        'name', sp.name
                    ) AS subscription_plan
                FROM vmsb_booking_details b
                LEFT JOIN indivisul_docs ui on ui.doc_name = 'profile_image' AND ui.user_id = b.user_id
                LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
                LEFT JOIN vms_zones z ON z.id = b.zone_id AND z.zone_status = 1
                LEFT JOIN indivisul_profiles up ON up.user_id = b.user_id
                LEFT JOIN ref_sports_name booking_sport ON booking_sport.sport_id = b.sport_id
                LEFT JOIN vmsb_subscription_plans sp ON sp.id = b.subscription_plan
                LEFT JOIN  users u ON u.id = b.user_id
                LEFT JOIN registration_process_datas rf ON rf.id = u.registration_id
                WHERE ${whereClause}
                ${orderQuery}
                LIMIT :limit OFFSET :offset`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );
            
            bookings.map((obj)=>{
                if (obj?.indivisul_doc?.doc_file) {
                    obj.indivisul_doc.doc_file = process.env.BASE_URL + obj.indivisul_doc.doc_file;
                } else {
                    obj.indivisul_doc = {
                        id: null,
                        userid:  obj?.user?.id || null, 
                        doc_file: process.env.APP_URL + '/private/profile/images.png'
                    };
                }
            })

           
            // Calculate pagination metadata
            const count = countResult.total;
            const totalPages = Math.ceil(count / limit);
            const hasNextPage = page < totalPages;
            const hasPrevPage = page > 1;
            
            return res.status(200).json({
                error: null,
                status: true,
                message: "Bookings retrieved successfully",
                data: bookings,
                currentPage: page,
                totalPages: totalPages,
                totalItems: count,
                itemsPerPage: limit,
                hasNextPage: hasNextPage,
                hasPrevPage: hasPrevPage
            });
        } catch (error) {
            // console.log(error)
            return next(error);
        }
    },
    getBookingFA:async (req, res, next) => {
        try {
            const [booking] = await sequelize.query(`
                SELECT 
                    b.*,
                    JSON_OBJECT(
                        'id', v.id,
                        'venue_code', v.venue_code,
                        'venue_name', v.venue_name,
                        'venue_address', v.venue_address,
                        'venue_rating', v.venue_rating,
                        'venue_gallery_url', v.venue_gallery_url,
                        'geofencing_type', v.geofencing_type,
                        'coordinates', v.coordinates,
                        'venue_description', v.venue_description,
                        'image_url', v.image_url,
                        'venue_capacity', v.venue_capacity,
                        'venue_radius', v.venue_radius,
                        'supervisor_name', v.supervisor_name,
                        'supervisor_contact', v.supervisor_contact,
                        'supervisor_email', v.supervisor_email,
                        'supervisor_id', v.supervisor_id,
                        'cluster_id', v.cluster_id,
                        'created_by', v.created_by,
                        'assigned_to', v.assigned_to
                    ) as venue,
                    JSON_OBJECT(
                        'id', u.id,
                        'first_name', u.first_name,
                        'last_name', u.last_name,
                        'email', u.email,
                        'player_type', up.athlete_level
                    ) as user,
                    JSON_OBJECT(
                        'id', ui.id,
                        'userid', ui.user_id,
                        'doc_file', ui.doc_file
                    ) as indivisul_doc,
                    JSON_OBJECT(
                        'id', sp.id,
                        'name', sp.name
                    ) AS subscription_plan
                FROM vmsb_booking_details b
                LEFT JOIN indivisul_docs ui on ui.doc_name = 'profile_image' AND ui.user_id = b.user_id
                LEFT JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
                LEFT JOIN vms_facilities f ON f.id = b.facility_id AND f.facility_status = 1
                LEFT JOIN vmsb_subscription_plans sp ON sp.id = b.subscription_plan
                LEFT JOIN indivisul_profiles up ON up.user_id = b.user_id
                LEFT JOIN ref_sports_name s ON s.sport_id = b.sport_id
                LEFT JOIN users u ON u.id = b.user_id
                WHERE b.id = :id AND b.is_status = 1
                LIMIT 1
            `, {
                replacements: { id: req.params.id },
                type: Sequelize.QueryTypes.SELECT
            });

            //  console.log(booking)
            if (!booking) {
                return res.status(404).json({
                    status: false,
                    error: "Booking not found",
                    message: "Booking not found",
                    data: null
                });
            }
            if (booking?.indivisul_doc?.doc_file) {
                booking.indivisul_doc.doc_file = process.env.BASE_URL + booking.indivisul_doc.doc_file;
            } else {
                booking.indivisul_doc = {
                    id: null,
                    userid:  booking?.user?.id || null, 
                    doc_file: process.env.APP_URL + '/private/profile/images.png'
                };
            }
            return res.status(200).json({
                status: true,
                error: null,
                message: "Booking retrieved successfully",
                data: booking
            });
        } catch (error) {
            console.error('Error in getBooking:', error);
            return next(error);
        }
    },
    get_DP_BOOKING_FA : async (req, res, next) => {
        try {
            let replacements = {};
            const venues = await sequelize.query(
                `SELECT DISTINCT
                    v.id,
                    v.venue_name 
                FROM vmsb_booking_details b
                JOIN vms_venues v ON v.id = b.venue_id AND v.venue_status = 1
                WHERE b.is_status = 1
                ORDER BY v.venue_name ASC`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false
                }
            );
            
            // Get unique sports
            const sports = await sequelize.query(
                `SELECT DISTINCT 
                     s.sport_id as id, 
                    s.sport_name 
                FROM vmsb_booking_details b
                JOIN vms_facilities f ON f.id = b.facility_id AND f.facility_status = 1
                JOIN ref_sports_name s ON f.facility_type = s.sport_id
                WHERE b.is_status = 1
                ORDER BY s.sport_name ASC`,
                {
                    replacements,
                    type: Sequelize.QueryTypes.SELECT,
                    logging: false,
                }
            );
            const subscriptions = await sequelize.query(
                `SELECT 
                sp.id,
                sp.duration_months ,
                sp.name
                FROM vmsb_booking_details b
                left JOIN vmsb_subscription_plans sp on sp.id = b.subscription_plan
                WHERE b.is_status = 1 AND sp.duration_months IS NOT NULL AND sp.duration_months <> ''
                GROUP by sp.duration_months 
                ORDER BY sp.duration_months ASC`, { logging: false, type: Sequelize.QueryTypes.SELECT }
            ) 
            const player_type = await sequelize.query(
                `SELECT DISTINCT p.athlete_level
                FROM vmsb_booking_details b
                LEFT JOIN indivisul_profiles p 
                    ON p.user_id = b.user_id
                WHERE p.athlete_level IS NOT NULL 
                  AND p.athlete_level <> '';
                `,
                 { logging: false, type: Sequelize.QueryTypes.SELECT }
            )
            const status = await sequelize.query(`SELECT DISTINCT b.booking_status
                FROM vmsb_booking_details b
                LEFT JOIN indivisul_profiles p ON p.user_id = b.user_id;
                `,
                 { logging: false, type: Sequelize.QueryTypes.SELECT }
            ) 
      return res.status(200).json({
        status: true,
        error: null,
        message: "Data retrieved successfully",
        data: {
          venues,
          sports,
          subscriptions,
          player_type,
          status
        },
      });
    } catch (err) {
      return next(err);
    }
  },
  checkBookingExpiry: (datetime, month) => {
    if (!datetime || !month) return "Invalid booking time or month";
    let isExpired;
    const current_date = new Date();
    const previous_date = new Date(datetime);
    const date_with_subscription_plan = new Date(previous_date);
    date_with_subscription_plan.setMonth(previous_date.getMonth() + month);
    isExpired = current_date > date_with_subscription_plan;
    return isExpired;
  },
};