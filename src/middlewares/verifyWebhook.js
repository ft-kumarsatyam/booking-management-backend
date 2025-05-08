import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

const verifyWebhookSignature = (req, res, next) => {
    try {
        const receivedSignature = req.headers['x-razorpay-signature'];
        
        if (!receivedSignature) {
            return res.status(400).json({
                error: 'Missing webhook signature',
                success: false,
                message: 'Missing webhook signature',
                data: null
            });
        }

        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
        if (!webhookSecret) {
            console.error('RAZORPAY_WEBHOOK_SECRET not found in environment variables');
            return res.status(500).json({
                error: 'Webhook secret not configured',
                success: false,
                message: 'Webhook secret not configured',
                data: null
            });
        }

        const body = req.body;

        const rawBody = typeof body === 'string' ? body : JSON.stringify(body);

        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(rawBody)
            .digest('hex');

        const isValidSignature = receivedSignature === expectedSignature;

        if (!isValidSignature) {
            return res.status(400).json({
                error: 'Invalid signature',
                success: false,
                message: 'Invalid signature',
                data: null
            });
        }

        next();

    } catch (error) {
        console.error('Webhook verification error:', error);
        return res.status(400).json({
            error: 'Webhook verification failed',
            success: false,
            message: 'Webhook verification failed',
            data: null
        });
    }
};

export default verifyWebhookSignature;