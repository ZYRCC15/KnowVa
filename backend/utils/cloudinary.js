import crypto from 'crypto';

// Uploads a file buffer to Cloudinary using signed REST API (returns null if Cloudinary env vars are not set)
export async function uploadToCloudinary({ buffer, filename, mimetype, folder = 'knowva', resourceType = 'auto', publicId = null }) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        return null;
    }

    const timestamp = Math.floor(Date.now() / 1000);
    // Cloudinary requires signed parameters in alphabetical order before appending apiSecret
    const params = { folder, timestamp };
    if (publicId) params.public_id = publicId;
    const toSign = Object.keys(params)
        .sort()
        .map(k => `${k}=${params[k]}`)
        .join('&') + apiSecret;
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    const formData = new FormData();
    formData.append('file', new Blob([buffer], { type: mimetype || 'application/octet-stream' }), filename);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    if (publicId) formData.append('public_id', publicId);
    formData.append('signature', signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
        method: 'POST',
        body: formData,
    });

    const data = await res.json();
    if (!res.ok || !data.secure_url) {
        throw new Error(data.error?.message || `Cloudinary upload failed (${res.status})`);
    }

    return { url: data.secure_url, publicId: data.public_id };
}
