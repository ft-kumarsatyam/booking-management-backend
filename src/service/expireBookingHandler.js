// services/bookingService.js
import sequelize from "../config/database.js";

export async function expireOldBookings() {
  try {
    console.log('Expire Old Bookings');
    // Update bookings whose plan duration has passed
    const [result] = await sequelize.query(`
      UPDATE vmsb_booking_details AS vbd
        JOIN vmsb_subscription_plans AS vsp 
            ON vbd.subscription_plan = vsp.id
        LEFT JOIN vmsb_slots AS vs
            ON vs.id = vbd.slot_id
        LEFT JOIN vmsb_master_slots AS vms
            ON vms.id = vs.slot_master_id
        SET
            vbd.is_expired = 0,
            vs.slot_capacity = vs.slot_capacity + 1,
            vms.slot_capacity = vms.slot_capacity + 1
        WHERE 
            DATE_ADD(vbd.booking_time, INTERVAL vsp.duration_months MONTH) < NOW()
            AND vs.slot_capacity + 1 <= vs.admin_slot_capacity
            AND vms.slot_capacity + 1 <= vms.admin_slot_capacity
    `);

    console.log(`✅ Expired bookings updated successfully.`);
  } catch (err) {
    console.error("❌ Error expiring bookings:", err);
  }
}
