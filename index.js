import express from "express"
import nodemailer from "nodemailer"
import dotenv from "dotenv"

dotenv.config()

const app = express()
app.use(express.json())

function requireEnv(name) {
    const value = process.env[name]

    if (!value) {
        throw new Error(`Missing env: ${name}`)
    }

    return value
}

const GMAIL_USER = requireEnv("GMAIL_USER")
const GMAIL_PASS = requireEnv("GMAIL_PASS")

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: GMAIL_USER,
        pass: GMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    },
    family: 4
})

async function sendWithLogging(to, subject, text, html) {

    const info = await transporter.sendMail({
        from: process.env.MAIL_FROM || GMAIL_USER,
        to,
        subject,
        text,
        html
    })

    console.log("MessageId:", info.messageId)
    console.log("Accepted:", info.accepted)
    console.log("Rejected:", info.rejected)

    return {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected
    }
}

app.post("/send-email", async (req, res) => {

    const { to, subject, text, html } = req.body

    if (!to || !subject) {
        return res.status(400).json({ message: "to va subject majburiy" })
    }

    if (!text && !html) {
        return res.status(400).json({ message: "text yoki html bo‘lishi kerak" })
    }

    try {
        const result = await sendWithLogging(to, subject, text, html)

        res.status(200).json({
            message: "Email sent",
            ...result
        })

    } catch (error) {

        console.error("Email error:", error.message)

        res.status(500).json({
            message: "Email yuborishda xatolik",
            error: error.message
        })
    }

})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})