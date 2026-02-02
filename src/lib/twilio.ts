import Twilio from "twilio";

type SendSmsArgs = {
    to: string;
    body: string;
};

export async function sendSms({ to, body }: SendSmsArgs) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !from) {
        throw new Error(
            "Twilio env vars missing. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER."
        );
    }

    const client = Twilio(accountSid, authToken);

    return await client.messages.create({
        to,
        from,
        body,
    });
}
