import nodemailer from 'nodemailer';

// Builds a Nodemailer transporter from SMTP_* env vars, or returns null if not configured
function createTransporter() {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
}

// Sends an email via Brevo's HTTPS API (works on Render free tier where SMTP ports are blocked)
async function sendViaBrevo({ to, name, subject, text, html }) {
    const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.SMTP_USER;
    const senderName = process.env.BREVO_SENDER_NAME || 'KnowVa';

    if (!senderEmail) {
        throw new Error('BREVO_SENDER_EMAIL is missing in environment.');
    }

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'accept': 'application/json',
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json',
        },
        body: JSON.stringify({
            sender: { name: senderName, email: senderEmail },
            to: [{ email: to, name }],
            subject,
            textContent: text,
            htmlContent: html,
        }),
    });

    if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Brevo API error (${res.status}): ${body}`);
    }
}

// Sends a co-author invitation email with a signed acceptance link.
// Priority: 1) Brevo HTTPS API (recommended for Render), 2) SMTP (local dev), 3) console log fallback.
export async function sendInvitationEmail({ to, name, projectId, token }) {
    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
    const acceptUrl = `${frontendUrl}/invitations/accept/${token}`;
    const subject = 'KnowVa Co-Author Invitation';
    const text = `Hi ${name},\n\nYou have been invited to collaborate on a research project in KnowVa.\nAccept your invitation here: ${acceptUrl}\n`;
    const html = `<p>Hi ${name},</p><p>You have been invited to collaborate on a research project in KnowVa.</p><p><a href="${acceptUrl}">Accept Invitation</a></p>`;

    // 1. Use Brevo HTTPS API when BREVO_API_KEY is configured
    if (process.env.BREVO_API_KEY) {
        await sendViaBrevo({ to, name, subject, text, html });
        return { delivered: true, mode: 'brevo', acceptUrl };
    }

    // 2. Fallback to SMTP (Nodemailer) if configured
    const transporter = createTransporter();
    if (transporter) {
        await transporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to,
            subject,
            text,
            html,
        });
        return { delivered: true, mode: 'smtp', acceptUrl };
    }

    // 3. Fallback to console log when no email provider is configured
    console.log(`[Mailer:console] Invitation for ${name} <${to}> (Project #${projectId}): ${acceptUrl}`);
    return { delivered: false, mode: 'console', acceptUrl };
}
