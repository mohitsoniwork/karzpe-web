import { NextResponse } from 'next/server';

export async function POST(req) {
    try {
        const body = await req.json();
        const { buyer_name, email, phone } = body;

        const INSTAMOJO_API_KEY = process.env.INSTAMOJO_API_KEY;
        const INSTAMOJO_AUTH_TOKEN = process.env.INSTAMOJO_AUTH_TOKEN;
        const INSTAMOJO_ENDPOINT = process.env.INSTAMOJO_API_URL || 'https://test.instamojo.com/api/1.1';
        const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

        if(!INSTAMOJO_API_KEY || !INSTAMOJO_AUTH_TOKEN) {
             return NextResponse.json({ error: 'Instamojo credentials missing from .env.local' }, { status: 500 });
        }

        const payload = new URLSearchParams({
            purpose: 'LoanCard Activation Fee',
            amount: '79',
            buyer_name: buyer_name || 'User',
            email: email || 'test@example.com',
            phone: phone || '9999999999',
            redirect_url: `${BASE_URL}/api/verify-payment`,
            send_email: 'false',
            send_sms: 'false',
            allow_repeated_payments: 'false'
        });

        const response = await fetch(`${INSTAMOJO_ENDPOINT}/payment-requests/`, {
            method: 'POST',
            headers: {
                'X-Api-Key': INSTAMOJO_API_KEY,
                'X-Auth-Token': INSTAMOJO_AUTH_TOKEN,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: payload
        });

        const data = await response.json();
        
        if (data.success) {
            return NextResponse.json({ 
                success: true, 
                payment_request_id: data.payment_request.id,
                longurl: data.payment_request.longurl 
            });
        } else {
            return NextResponse.json({ success: false, error: data.message }, { status: 400 });
        }

    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
