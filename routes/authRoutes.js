import express from "express";
import validate from "../src/validations/init.js";
import {
  register,
  login,
  getAllUser,
  checkApiKeyTest,
  getUserProfile,
} from "../src/controllers/userController.js";
import {
  addSubscription,
  getSubscriptionsById,
  editSubscription,
  deleteSubscription,
} from "../src/controllers/SubscriptionsController.js";
import { DiscountController } from "../src/controllers/discountController.js";
import getAllSubscriptions from "../src/controllers/SubscriptionsController.js";
import cors from "cors";
import verifyApiKey from "../src/middlewares/apiKey.js";
// import { addSlots, getSlotsById, editSlots, deleteslots } from '../src/controllers/SlotsController.js';
import getAllSlots from "../src/controllers/SlotsController.js";
import OtherApiController from "../src/controllers/OtherApiController.js";
import getAllDetailsVenueAvailableForBooking from "../src/controllers/SlotBookingProcessController.js";
import homePageController from "../src/controllers/homePage.js";
import { bookingController } from "../src/controllers/bookingController.js";
import { venueSchema } from "../src/validations/venue/venue.js";
// import { bookingSchema } from '../src/validations/bookings/bookings.js';
import SlotsController from "../src/controllers/SlotsController.js";
import {
  authH,
  auth,
  movieToNew,
  ifauth,
} from "../src/middlewares/authMiddlewares.js";
import paymentRouter from "./payment.js";
import webhooksRouter from "./webhookRoutes.js";
import  paymentController  from "../src/controllers/paymentController.js";
import extRouter from "./extRoutes.js";
import cartRouter from "./cartRouter.js";
import { HDFCSmartPayService } from "../src/service/HDFCSmartPay.service.js";
// import i18next from './i18n.js';
// import middleware from 'i18next-http-middleware';
import { upload } from "../src/service/s3/multer-s3.service.js";
import { DiscountService } from "../src/service/discount.service.js";
import { checkRegistrationCompletion } from "../src/middlewares/checkRegistrationMiddleware.js";

const hdfcService = new HDFCSmartPayService();
const discountService = new DiscountService();

const router = express.Router();
/**
 *  Title : User Registration Module
 *  Description :  it used to create the user,update, delete and get all details of users etc functionality routes are given below.
 */

router.post("/register", register);
router.post("/login", login);
router.get("/getAllUser", getAllUser);
router.get("/checkApiKeyTest", checkApiKeyTest);

/***
 * Title :- user subscriptions module
 * Description :-  User subscription module used  to save the subscription details sports wise at admin panel
 *
 */

router.post("/addSubscriptions", authH, addSubscription);
router.get("/getAllsubscriptions", authH, getAllSubscriptions);
router.get("/getsubscriptionsById/:id", authH, getSubscriptionsById);
router.post("/editSubscriptions/:id", authH, editSubscription);
router.post("/deleteSubscriptions/:id", authH, deleteSubscription);
// router.get('/getAllSports', getAllSports);

/***
 *  Title :- add slot subscriptions module
 *  Description :- subscriptions module
 *
 */

/***
 *
 * Title :- user subscriptions module
 * Description :-  User subscription module used  to save the subscription details sports wise at admin panel
 *
 */

router.get('/v2/getallslots', authH, SlotsController.masterSlots);
router.get('/v2/getallslots/:id', authH, SlotsController.getChildSlots);
router.post('/v2/updateslotstatus', authH, SlotsController.updateSlotStatus);

router.post('/addSlots', authH, SlotsController.addSlots);
router.get('/getAllSlots', authH, SlotsController.getAllSlots);
router.get('/getslotsById/:id', authH, SlotsController.getSlotsById);
router.post('/editSlots/:id', authH, SlotsController.editSlots);
router.post('/editSlotsValidationForSubscriptionPlans/:id', authH, SlotsController.editSlotsValidationForSubscriptionPlans);
router.post('/editchildslots/:id', authH, SlotsController.editChildSlot);
router.post('/deleteslots/:id', authH, SlotsController.deleteslots);
router.post('/deleteZoneWiseSlots/:id', authH, SlotsController.deleteslotsbyZonedetails);
// router.get("/getAllSports", authH, SlotsController.getAllSports)
/***
 * Title : Required API
 * Descriptions :- Booking details
 *
 */
//
router.get("/getAllClusters", OtherApiController.getAllClusters);
router.get("/getAllsports", OtherApiController.getSportsDropDown);
router.get("/getAllVenue", authH, OtherApiController.getVenues);

// router.get('/getAllZone', getAllZone);
// router.get('/getAllFacilities', getAllFacilities);

/****
 *
 * Title :- Get all venue by Id
 * Description :- get all venue details
 *
 */

router.get(
  "/getAllVenueByClusterId/:id",
  authH,
  OtherApiController.getAllVenueByClusterId
);
router.get(
  "/getAllFacilityByVenueId/:id",
  OtherApiController.getAllFacilityByVenueId
);

router.get('/slot/dropdown/getAllZoneByvenueId/:id', OtherApiController.getAllZoneByVenueId);
router.get('/slot/dropdown/getAllsports', OtherApiController.getAllSportsForSlotDP);
// router.get('/getAllFacilitiesById', getAllFacilitiesById);

/***
 * Title :- Others API
 * Description :- get all sports details
 *
 */

// router.get('/getAllSports', getAllSports);

/***
 * Title : Booking details
 * Descriptions :- Booking details
 *
 */

router.get(
  "/getAllDetailsVenueAvailableForBooking",
  getAllDetailsVenueAvailableForBooking
);

router.get("/venue", homePageController.getVenues);
router.get("/v2/venue/list",homePageController.getVenues)
router.get("/v2/venue/infra",homePageController.getVenuesInfra)
router.get("/v2/venue/infra/:id",homePageController.getVenue)

router.get("/venue/getslots", ifauth, homePageController.getSlots);
router.get("/v2/venue/getzones", ifauth, homePageController.getvenueZones);
router.get("/v2/venue/subscriptions", ifauth,checkRegistrationCompletion, homePageController.getvenuSubscrption);
router.get("/venue/getslots/pendingcount", homePageController.getPendingCount);

router.get("/venue/:id", homePageController.getVenue);

// need token into header
router.post("/booking", authH, checkRegistrationCompletion, bookingController.createBooking);
router.get("/booking", bookingController.getBookings);
router.get("/booking/:id", ifauth, bookingController.getBooking);
router.get("/booking/export", bookingController.exportBooking);

// send user id from header & send that into req.user.id

// Allow either authentication method
router.get(
  "/mybooking",
  (req, res, next) => {
    if (req.headers.authorization || req.query.auth) {
      auth(req, res, next);
    } else {
      movieToNew(req, res, next);
    }
  },
  bookingController.getMyBookings
);
router.get(
  "/mybooking/:id",
  (req, res, next) => {
    if (req.headers.authorization || req.query.auth) {
      auth(req, res, next);
    } else {
      movieToNew(req, res, next);
    }
  },
  bookingController.getBooking
);

router.get("/download/booking/:id", OtherApiController.downloadBooking);
router.post("/status/cluster", authH, OtherApiController.postStatusOfCluster);
router.post("/status/venue", authH, OtherApiController.postStatusOfVenue);
router.post("/status/facility", authH, OtherApiController.postStatusOfFacility);
router.post("/status/zone", authH, OtherApiController.postStatusOfZone);

router.post(
  "/status/bulk/slot",
  authH,
  OtherApiController.UpdateBulkSlotStatus
);
router.post("/status/:model", authH, OtherApiController.updateBookingStatus);

router.put(
  "/admin/slots/status/:id",
  authH,
  OtherApiController.updateTheSLotStatus
);

router.get("/admin/homescreen", OtherApiController.getHomeScreenData);
router.get("/admin/homescreen/booking", authH, bookingController.getBookingsFA);
router.get("/admin/homescreen/booking/dropdown", bookingController.get_DP_BOOKING_FA);
router.get("/admin/homescreen/booking/:id", authH, bookingController.getBookingFA);

router.get("/user/profile", authH, getUserProfile);
// router.get('/user/booking/users',authH, getUserListing)
// const admin = Router()

// admin.get('/homeScreen/booking', homePageController.getBookingFA);
// admin.get('/homeScreen/slot', homePageController.getSlotFA);

// router.use('/admin', admin)
router.get(
  "/v3/checkAndGet/booking",
  authH,
  OtherApiController.VThreeGetBookingDetails
);
router.post(
  "/v3/checkAndGet/booking",
  authH,
  OtherApiController.VThreeCheckAndUpdate
);
router.get(
  "/v3/admin/user-booking",
  authH,
  OtherApiController.VThreeGetUserBookingDetails
);

router.post("/checkAndGet/:model", OtherApiController.checkAndUpdate);
router.post(
  "/v2/checkAndGet/:model",
  authH,
  OtherApiController.checkAndUpdateForMobile
);

router.use("/payment", paymentRouter);
router.use("/webhook", webhooksRouter);
router.use("/ext", extRouter);

router.use("/cart", authH, cartRouter);

//subscriptions
router.get("/subscriptions", ifauth, checkRegistrationCompletion, homePageController.getSubscriptionsByFacilityId);
router.get("/v2/admin/masterslot/subscriptions", ifauth, homePageController.getSubscriptionsByFacilityIdForAdminMasterSlot);
router.get('/subscription/check', authH, SlotsController.checkSubscriptionPlanExists)
router.get("/order/status/:id", authH, hdfcService.trackOrderStatus);

// Diccount Routes
router.get("/discount/playerTypes", DiscountController.getPlayerTypes);
router.post("/discount/apply", authH, upload.single("file"), discountService.applyApplication);
router.get("/discount/applications", authH, discountService.getAllApplications);
router.get("/discount/users/applications", authH, discountService.getUserApplications);
router.post("/discount/update/:id", authH, upload.single("file"), discountService.updateApplicationStatus);
router.get("/discount/users/track_application/:id", authH, discountService.trackApplication);
router.get("/discount/veiw_application/:id", authH, discountService.viewApplicationDocument);

// Invoice routes
router.get("/download/invoice/:id", paymentController.downloadInvoice);
export default router;
