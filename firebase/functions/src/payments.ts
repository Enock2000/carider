import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Stripe from 'stripe';

const stripe = new Stripe(functions.config().stripe.secret_key, {
    apiVersion: '2023-10-16',
});

const db = admin.firestore();

/**
 * Create a Stripe payment intent
 */
export const createPaymentIntent = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
    }

    const { amount, currency = 'usd', rideId } = data;

    if (!amount || amount <= 0) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid amount');
    }

    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency,
            metadata: {
                rideId,
                userId: context.auth.uid,
            },
        });

        return {
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
        };
    } catch (error: any) {
        console.error('Error creating payment intent:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});

/**
 * Handle Stripe webhooks
 */
export const handleStripeWebhook = functions.https.onRequest(async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = functions.config().stripe.webhook_secret;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
    } catch (err: any) {
        console.error('Webhook signature verification failed:', err.message);
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object as Stripe.PaymentIntent;
            await handlePaymentSucceeded(paymentIntent);
            break;

        case 'payment_intent.payment_failed':
            const failedPayment = event.data.object as Stripe.PaymentIntent;
            await handlePaymentFailed(failedPayment);
            break;

        default:
            console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
});

async function handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    const { rideId } = paymentIntent.metadata;

    if (!rideId) {
        console.error('No rideId in payment intent metadata');
        return;
    }

    try {
        // Update ride payment status
        await db.collection('rides').doc(rideId).update({
            paymentStatus: 'completed',
            paymentId: paymentIntent.id,
        });

        // Create payment record
        await db.collection('payments').add({
            rideId,
            amount: paymentIntent.amount / 100, // Convert from cents
            method: 'card',
            status: 'completed',
            stripePaymentIntentId: paymentIntent.id,
            createdAt: Date.now(),
            completedAt: Date.now(),
        });

        console.log(`Payment succeeded for ride: ${rideId}`);
    } catch (error) {
        console.error('Error handling payment success:', error);
    }
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const { rideId } = paymentIntent.metadata;

    if (!rideId) {
        console.error('No rideId in payment intent metadata');
        return;
    }

    try {
        await db.collection('rides').doc(rideId).update({
            paymentStatus: 'failed',
            paymentId: paymentIntent.id,
        });

        console.log(`Payment failed for ride: ${rideId}`);
    } catch (error) {
        console.error('Error handling payment failure:', error);
    }
}
