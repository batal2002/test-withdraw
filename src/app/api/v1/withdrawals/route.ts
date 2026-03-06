import { NextResponse } from "next/server";

const requests = new Map();

export async function POST(req: Request) {
    const body = await req.json();
    const key = req.headers.get("Idempotency-Key");

    const amount = Number(body.amount);
    if (Number.isNaN(amount) || amount <= 0) {
        return NextResponse.json({ error: "Amount must be a positive number" }, { status: 400 });
    }

    if (requests.has(key)) {
        return NextResponse.json({ error: "Duplicate request" }, { status: 409 });
    }

    const id = crypto.randomUUID();

    const withdrawal = {
        id,
        amount,
        destination: body.destination,
        status: "pending",
    };

    requests.set(key, withdrawal);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    return NextResponse.json(withdrawal);
}
