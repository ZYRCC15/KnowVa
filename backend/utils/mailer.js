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

// Sends a co-author invitation email with a signed acceptance link (falls back to console log if SMTP is not set)
export async function sendInvitationEmail({ to, name, projectId, token }) {
    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
    const acceptUrl = `${frontendUrl}/invitations/accept/${token}`;
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`[Mailer:console] Invitation for ${name} <${to}> (Project #${projectId}): ${acceptUrl}`);
        return { delivered: false, mode: 'console', acceptUrl };
    }

    await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject: 'KnowVa Co-Author Invitation',
        text: `Hi ${name},\n\nYou have been invited to collaborate on a research project in KnowVa.\nAccept your invitation here: ${acceptUrl}\n`,
        html: `<p>Hi ${name},</p><p>You have been invited to collaborate on a research project in KnowVa.</p><p><a href="${acceptUrl}">Accept Invitation</a></p>`,
    });

    return { delivered: true, mode: 'smtp', acceptUrl };
}
