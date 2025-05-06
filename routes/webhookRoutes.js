import express from 'express';
import WebhookController from '../src/controllers/webhookController.js';
import verifyWebhookSignature from '../src/middlewares/verifyWebhook.js';
import verifyHmacMiddleware from "../src/middlewares/hdfcMiddleware.js"
const router = express.Router();

// Apply JSON middleware with raw body capture
router.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

// Define the webhook route
router.post("/", verifyWebhookSignature, WebhookController.handleWebhook);
router.post("/payment/capture", verifyHmacMiddleware, WebhookController.handleHDFCWebhook);

export default router;