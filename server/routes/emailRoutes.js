import express from "express";
import cors from "cors";
import sendEmail from "../controllers/sendEmail.js";
import twilio from "twilio";

const app = express();
app.use(cors());
app.use(express.json());

const client = twilio(process.env.TWILIO_ACCOUNTID, process.env.TWILIO_AUTH);

const router = express.Router();

router.post('/send-alert', async (req, res) => {
    const { count } = req.body;

    try {
        await sendEmail(count);

        const message = await client.messages.create({
            from: "whatsapp:+14155238886",
            to: "whatsapp:+917978185740",
            body: `🚨 Alert: Crowd count exceeded! Current count: ${count}`
        });

        return res.status(200).json({
            success: true,
            message: "Alert email and WhatsApp message sent",
            sid: message.sid
        });

    } catch (err) {
        console.error("Error sending alert:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to send alert"
        });
    }
});

export default router;
