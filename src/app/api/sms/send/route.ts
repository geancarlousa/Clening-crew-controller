import { NextResponse } from "next/server";
import { sendSms } from "@/lib/twilio";

// OPTIONAL: if you store jobs in Firestore and want to fetch job data by jobId,
// you can add that later. For now, this route requires phone + message.

// Only mock if YOU explicitly enable it
const ALLOW_SMS_MOCK = process.env.ALLOW_SMS_MOCK === "true";

function normalizePhone(phone: string) {
    // basic cleanup; expects E.164 like +14045551234
    return phone.trim().replace(/\s+/g, "");
}

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);

        if (!body) {
            return NextResponse.json(
                { ok: false, error: "Invalid JSON body." },
                { status: 400 }
            );
        }

        const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
        const phoneRaw = typeof body.phone === "string" ? body.phone : "";
        const message = typeof body.message === "string" ? body.message.trim() : "";

        // If your old code relied on jobId to fetch phone/message, you can do that later.
        // For now, require what Twilio actually needs:
        const phone = normalizePhone(phoneRaw);

        // STRICT validation (no silent mock)
        const missing: string[] = [];
        if (!phone) missing.push("phone");
        if (!message) missing.push("message");

        // jobId is optional unless your business rule requires it.
        // If you want it required, uncomment:
        // if (!jobId) missing.push("jobId");

        if (missing.length > 0) {
            if (ALLOW_SMS_MOCK) {
                // Explicit mock mode for development/testing only
                return NextResponse.json({
                    ok: true,
                    mocked: true,
                    reason: `Missing fields: ${missing.join(", ")}`
                });
            }

            return NextResponse.json(
                { ok: false, error: `Missing required fields: ${missing.join(", ")}` },
                { status: 400 }
            );
        }

        // Optional: validate E.164 quickly
        if (!phone.startsWith("+") || phone.length < 11) {
            return NextResponse.json(
                { ok: false, error: "Phone must be in E.164 format, e.g. +14045551234" },
                { status: 400 }
            );
        }

        const result = await sendSms({ to: phone, body: message });

        return NextResponse.json({
            ok: true,
            mocked: false,
            jobId: jobId || null,
            sid: result.sid
        });
    } catch (error: any) {
        console.error("SMS Error:", error);
        return NextResponse.json(
            { ok: false, error: error.message || "Failed to send SMS" },
            { status: 500 }
        );
    }
}
