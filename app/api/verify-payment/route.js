import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req) {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

        // Pass the Razorpay secret here
        const secret = process.env.RAZORPAY_KEY_SECRET || 'mock_secret_ABcdEF123456';

        // Verify the signature
        const hmac = crypto.createHmac('sha256', secret);
        hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
        const generated_signature = hmac.digest('hex');

        if (generated_signature === razorpay_signature) {
            // Payment is successful and verified
            return NextResponse.json({ success: true, message: 'Payment verified successfully' });
        } else {
            // Signature mismatch usually means foul play
            return NextResponse.json({ success: false, message: 'Payment verification failed' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
