import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req) {
    try {
        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1wD0vW2d3f4g5H',
            key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_secret_ABcdEF123456',
        });

        const options = {
            amount: 7900,  // Amount is in currency subunits (paise for INR, 79 * 100 = 7900)
            currency: "INR",
            receipt: "receipt_order_" + Math.floor(Math.random() * 10000),
        };

        const order = await instance.orders.create(options);
        
        return NextResponse.json({ success: true, order });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
