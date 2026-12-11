const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { queryOne, queryAll, run, transaction } = require('../db/database');
const { AppError } = require('./errorHandler');

const AUTH_COOKIE = 'modave_token';
const GUEST_COOKIE = 'modave_sid';

const USER_PUBLIC_COLUMNS =
  'id, name, email, phone, address_line1, address_line2, city, state, pincode, created_at, updated_at';

function signToken(user) {
  return jwt.sign({ userId: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function isHttpsRequest(res) {
  const req = res.req;
  if (!req) return config.nodeEnv === 'production';
  return Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
}

function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(res),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(res),
    path: '/',
  });
}

function extractToken(req) {
  if (req.cookies && req.cookies[AUTH_COOKIE]) {
    return req.cookies[AUTH_COOKIE];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function ensureGuestSession(req, res) {
  const headerGuestId =
    typeof req.headers['x-guest-id'] === 'string' ? req.headers['x-guest-id'].trim() : '';
  if (headerGuestId && /^[a-zA-Z0-9_-]{8,64}$/.test(headerGuestId)) {
    req.guestSessionId = headerGuestId;
    return headerGuestId;
  }

  let sid = req.cookies && req.cookies[GUEST_COOKIE];
  if (!sid || !/^[a-zA-Z0-9_-]{8,64}$/.test(sid)) {
    sid = crypto.randomUUID();
    res.cookie(GUEST_COOKIE, sid, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttpsRequest(res),
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }
  req.guestSessionId = sid;
  return sid;
}

function optionalAuth(req, res, next) {
  ensureGuestSession(req, res);
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = queryOne(`SELECT ${USER_PUBLIC_COLUMNS} FROM users WHERE id = ?`, [decoded.userId]);
    req.user = user || null;
  } catch (_) {
    req.user = null;
  }
  return next();
}

function requireAuth(req, res, next) {
  optionalAuth(req, res, () => {
    if (!req.user) {
      return next(new AppError(401, 'Please sign in to access this resource.'));
    }
    return next();
  });
}

function getCartOwnerKey(req) {
  if (req.user) {
    return `user:${req.user.id}`;
  }
  return `guest:${req.guestSessionId}`;
}

function mergeGuestCartToUser(guestSessionId, userId) {
  if (!guestSessionId || !userId) return;
  const guestOwner = `guest:${guestSessionId}`;
  const userOwner = `user:${userId}`;

  transaction(() => {
    const guestItems = queryAll(
      `SELECT ci.id, ci.product_id, ci.variant_id, ci.quantity, pv.stock
       FROM cart_items ci
       JOIN product_variants pv ON pv.id = ci.variant_id
       WHERE ci.owner_key = ?`,
      [guestOwner]
    );

    for (const item of guestItems) {
      if (item.stock <= 0) continue;
      const existing = queryOne(
        'SELECT id, quantity FROM cart_items WHERE owner_key = ? AND variant_id = ?',
        [userOwner, item.variant_id]
      );
      if (existing) {
        const mergedQty = Math.min(existing.quantity + item.quantity, item.stock);
        run(
          "UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?",
          [mergedQty, existing.id]
        );
      } else {
        const clampedQty = Math.min(item.quantity, item.stock);
        run(
          'INSERT INTO cart_items (owner_key, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
          [userOwner, item.product_id, item.variant_id, clampedQty]
        );
      }
    }

    run('DELETE FROM cart_items WHERE owner_key = ?', [guestOwner]);

    const guestSession = queryOne('SELECT promo_code FROM cart_sessions WHERE session_key = ?', [
      guestOwner,
    ]);
    if (guestSession && guestSession.promo_code) {
      const userSession = queryOne('SELECT promo_code FROM cart_sessions WHERE session_key = ?', [
        userOwner,
      ]);
      if (!userSession || !userSession.promo_code) {
        run(
          `INSERT INTO cart_sessions (session_key, promo_code, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT(session_key) DO UPDATE SET promo_code = excluded.promo_code, updated_at = datetime('now')`,
          [userOwner, guestSession.promo_code]
        );
      }
      run('DELETE FROM cart_sessions WHERE session_key = ?', [guestOwner]);
    }
  });
}

module.exports = {
  AUTH_COOKIE,
  GUEST_COOKIE,
  USER_PUBLIC_COLUMNS,
  signToken,
  setAuthCookie,
  clearAuthCookie,
  optionalAuth,
  requireAuth,
  getCartOwnerKey,
  mergeGuestCartToUser,
};
