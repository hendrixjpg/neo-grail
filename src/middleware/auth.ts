import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  
  // Handle sandbox simulation tokens for nested preview iframes
  if (token.startsWith('sandbox-')) {
    try {
      const parts = token.split('-');
      const userId = parts[1] || 'sandbox-user-123';
      const email = parts[2] ? decodeURIComponent(parts[2]) : 'sandbox.vip@grails.com';
      const decoded: DecodedIdToken = {
        uid: userId,
        email: email,
        email_verified: true,
        auth_time: Math.floor(Date.now() / 1000),
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
        firebase: {
          identities: {},
          sign_in_provider: 'google.com'
        },
        aud: 'sandbox',
        iss: 'sandbox',
        sub: userId
      };
      req.user = decoded;
      return next();
    } catch (err) {
      console.error('Error parsing sandbox token:', err);
      return res.status(401).json({ error: 'Unauthorized: Invalid sandbox token' });
    }
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
