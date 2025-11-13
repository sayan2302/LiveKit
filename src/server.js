import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { AccessToken } from 'livekit-server-sdk';


dotenv.config();


const app = express();
app.use(cors());
app.use(express.json());


const PORT = process.env.PORT || 4000;
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_URL = process.env.LIVEKIT_URL; // optional: used for debug/response


if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    console.error('Missing LIVEKIT_API_KEY or LIVEKIT_API_SECRET in environment');
    process.exit(1);
}


// Health
app.get('/health', (req, res) => res.json({ ok: true }));


// Token endpoint
// Example: GET /token?room=test&identity=sayan&name=Sayan
app.get('/token', async (req, res) => {
    const { room, identity, name } = req.query;

    if (!identity) {
        return res.status(400).json({ error: 'identity is required' });
    }

    const roomName = room || 'default-room';

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
        identity: identity,
        name: name || identity,
    });

    at.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true,
    });

    const jwt = await at.toJwt();

    res.json({ token: jwt, livekitUrl: LIVEKIT_URL, room: roomName });
});




app.listen(PORT, () => {
    console.log(`LiveKit token server running on http://localhost:${PORT}`);
});