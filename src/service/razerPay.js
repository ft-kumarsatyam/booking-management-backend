import Razorpay from 'razorpay'
import dotenv from 'dotenv';
dotenv.config();

class RazorPayService {
    constructor() {
        this.keyId = process.env.RAZORPAY_KEY_ID;
        this.keySecret = process.env.RAZORPAY_KEY_SECRET;

        // Check if required keys are present
        if (!this.keyId || !this.keySecret) {
            console.warn('Warning: Razorpay API keys are missing. Please check your environment variables for RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET');
            // Set default empty values to prevent crashes
            this.keyId = '';
            this.keySecret = '';
        }

        // this.logger = logger;
        this.razorpay = new Razorpay({
            key_id: this.keyId,
            key_secret: this.keySecret,
        });
    }

    async createOrder(orderData) {
        try {
            const options = {
                amount: orderData.amount,
                currency: orderData.currency,
                receipt: this.generateReceiptId(),
                notes: orderData.metadata || orderData.notes || {},
                partial_payment: orderData.partial_payment || false
            };
            // Conditionally include transfers and payment_capture
            if (Array.isArray(orderData.transfers) && orderData.transfers.length > 0) {
                options.transfers = orderData.transfers;
                options.payment_capture = 1;
            }

            const razorpayOrder = await this.razorpay.orders.create(options);

            // Validate Razorpay response
            if (!razorpayOrder || !razorpayOrder.id) {
                throw {
                    success: false,
                    status: 400,
                    message: 'Invalid order response from Razorpay'
                };
            }

            const paymentOrder = {
                id: razorpayOrder.id,
                entity: razorpayOrder.entity,
                amount: razorpayOrder.amount,
                amount_paid: razorpayOrder.amount_paid,
                amount_due: razorpayOrder.amount_due,
                currency: razorpayOrder.currency,
                receipt: razorpayOrder.receipt,
                status: razorpayOrder.status,
                attempts: razorpayOrder.attempts,
                notes: razorpayOrder.notes,
                created_at: new Date(razorpayOrder.created_at * 1000),
                customerId: orderData.customerId
            };

            return {
                success: true,
                data: paymentOrder,
                error: null
            };

        } catch (error) {
            // Handle authentication errors
            if (error.error?.code === 'AUTHENTICATION_FAILED') {
                return {
                    success: false,
                    status: 400,
                    error,
                    message: 'API authentication failed. Please check your credentials.'
                };
            }

            // Handle specific Razorpay errors
            if (error.error?.code === 'BAD_REQUEST_ERROR') {
                return {
                    success: false,
                    status: 400,
                    error,
                    message: error.error.description || 'Invalid payment request'
                };
            }

            // Handle missing required fields
            if (error.error?.code === 'MISSING_REQUIRED_FIELD') {
                return {
                    success: false,
                    status: 400,
                    error,
                    message: 'Required field is missing'
                };
            }

            // Handle generic errors
            return {
                success: false,
                status: error.status || 500,
                message: error.message || 'Failed to create payment order',
                error: error
            };
        }
    }
    async getOrder(id) {
        try {
            let result = await this.razorpay.orders.fetch(id)
            return {
                
                success : true,
                data :result
            }
        } catch (error) {
            return {
                success: false,
                status: error.statusCode || 400,
                message: error?.error?.description || 'Order ID does not exist',
                error: error?.error || error.message
            };
        }
    }

    async getPaymentTransfer() {
        try {
            // Fetch all payments
            const payments = await this.razorpay.payments.all();
            
            // Fetch all orders
            const orders = await this.razorpay.orders.all();

            return {
                success: true,
                data: {
                    payments: payments,
                    orders: orders
                }
            };
        } catch (error) {
            return {
                success: false,
                status: error.statusCode || 400,
                message: error.description || 'Failed to fetch payments and orders',
                error: error
            };
        }
    }
    async getPayment(id) {
        try {
            const razorpayPayment = await this.razorpay.payments.fetch(id);
            
            // Handle Razorpay specific error cases
            if (razorpayPayment.error) {
                if (razorpayPayment.error.code == 'BAD_REQUEST_ERROR' && 
                    razorpayPayment.error.description == 'The id provided does not exist') {
                    return {
                        success: false,
                        status: 400,
                        message: 'Payment ID does not exist',
                        error: razorpayPayment.error
                    };
                } else{
                    return {
                        success: false,
                        status: 400,
                        message: 'Invalid payment response from Razorpay',
                        error: razorpayPayment.error
                    };
                }
            }

            // Map payment data based on payment method
            return {
                success: true,
                status : 200,
                message : "payload created for payment",
                data: razorpayPayment
            }; 
        } catch (error) {
            return {
                success : false,
                status: error.statusCode || 400,
                message: error.description || 'Failed to get the payment id',
                error: error
            };
            // return next(error)
        }
    }
    async capturePayment(id, amount) {
        try {
            // Validate input parameters
            if (!id) {
                throw new Error('Payment ID is required');
            }

            if (!amount) {
                throw new Error('Capture amount is required');
            }

            // Capture the payment with specified amount
            const razorpayPayment = await this.razorpay.payments.capture(id, amount);

            // Validate the capture response
            if (!razorpayPayment || !razorpayPayment.status) {
                throw new Error('Invalid capture response from Razorpay');
            }

            // Check if payment was successfully captured
            if (razorpayPayment.status !== 'captured') {
                throw new Error(`Payment capture failed with status: ${razorpayPayment.status}`);
            }

            return {
                success: true,
                status: 200,
                message: "Payment successfully captured",
                razorpayPayment,
                data: {}
            };
        } catch (error) {
            return {
                success: false,
                status: error.statusCode || 400,
                message: error.description || error.message || error.error.description || 'Failed to capture payment',
                service: 'error while geting the capture detials',
                error
            };
        }
    }
    generateReceiptId() {
        return `receipt_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    }
    async validatePayment(paymentData) {
        try {
            // Verify payment with Razorpay (example: signature verification)
            const razorpayPayment = await this.razorpay.payments.fetch(paymentData.paymentId);
            const paymentOrder = {
                id: razorpayPayment.order_id,
                payment_id: razorpayPayment.id,
                amount: razorpayPayment.amount / 100, // Convert from paise
                currency: razorpayPayment.currency,
                status: this.mapRazorpayStatus(razorpayPayment.status),
                createdAt: new Date(razorpayPayment.created_at * 1000),
                customerId: paymentData.customerId,
                metadata: razorpayPayment.notes || {},
            };
            return paymentOrder;
        } catch (error) {
            // this.logger.error('Failed to validate payment', error, { paymentData });
            throw {
                success : false,
                status: error.statusCode || 400,
                message: `Payment validation error: ${error.message}`
            };
        }
    }

    mapRazorpayStatus(status) {
        switch (status) {
            case 'created':
                return OrderStatus.CREATED;
            case 'authorized':
                return OrderStatus.AUTHORIZED;
            case 'captured':
                return OrderStatus.CAPTURED;
            case 'refunded':
                return OrderStatus.REFUNDED;
            case 'failed':
                return OrderStatus.FAILED;
            default:
                return OrderStatus.PENDING;
        }
    }
    async getAccountDetails(accountId) {
        try {
            // Use the existing razorpay instance to fetch single account
            const account = await this.razorpay.accounts.fetch(accountId);


            // Return only the account information
            const accountDetails = {
                ...account,
                account_id: account.id,
                created_at: new Date(account.created_at * 1000)
            };

            return {
                success: true,
                status: 200,
                message: "Account details retrieved successfully",
                data: accountDetails
            };
        } catch (error) {
            return {
                success: false,
                status: error.statusCode || 400,
                message: error.description || 'Failed to fetch account details',
                error
            };
        }
    }
}


export default new RazorPayService()