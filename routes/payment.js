
import express from 'express'
const router = express.Router();
import paymentController from '../src/controllers/paymentController.js';
import AccountController from '../src/controllers/accountController.js';

import {authH} from '../src/middlewares/authMiddlewares.js';

router.post('/order',authH, paymentController.createOrder)
router.post('/updatePaymentStatus',authH, paymentController.updatePaymentStatus)
router.post('/dismiss', authH, paymentController.updateDismissStatus)
// router.post('/validate', paymentController.validatePayment);
// router.get('/orders/:orderId', paymentController.getOrder);
router.use(authH, AccountController.checkAdminAccess);

router.post('/accounts', AccountController.createAccount);
router.put('/accounts/:id', AccountController.updateAccount);
router.delete('/accounts/:id', AccountController.deleteAccount);
router.get('/accounts', AccountController.getAccounts);
router.get('/accounts/:id', AccountController.getAccountById);

router.post('/assign', AccountController.assignVenueToAccount);
router.get('/assignments', AccountController.getVenueAssignments);

// router.post("/success-payment", paymentController.successPaymentHandler);



export default router;