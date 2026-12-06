import crypto from 'crypto';

export const SESSION_COOKIE_NAME = 'knowva_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecret() {
    const secret = process.env.SESSION_SECRET;
    if (!secret) {
        throw new Error('SESSION_SECRET is missing in environment');
    }
    return secret;
}

export function getCookieOptions() {
    const isProd = process.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'none' : 'lax',
        maxAge: SESSION_TTL_MS,
    };
}

export function signSessionToken(userId) {
    const payload = Buffer.from(
        JSON.stringify({
            uid: userId,
            exp: Date.now() + SESSION_TTL_MS,
        })
    ).toString('base64url');

    const sig = crypto
        .createHmac('sha256', getSecret())
        .update(payload)
        .digest('base64url');

    return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [payload, sig] = parts;
    const expectedSig = crypto
        .createHmac('sha256', getSecret())
        .update(payload)
        .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        return null;
    }

    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!data?.uid || !data?.exp || Date.now() > data.exp) {
            return null;
        }
        return data;
    } catch {
        return null;
    }
}

export function requireAuth(req, res, next) {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    const session = verifySessionToken(token);
    if (!session) {
        return res.status(401).json({ message: 'Authentication required.' });
    }
    req.userId = session.uid;
    next();
}
