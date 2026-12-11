const express = require('express');
const bcrypt = require('bcryptjs');
const { queryOne, run } = require('../db/database');
const {
  USER_PUBLIC_COLUMNS,
  signToken,
  setAuthCookie,
  clearAuthCookie,
  optionalAuth,
  requireAuth,
  mergeGuestCartToUser,
} = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');
const {
  validateRegisterInput,
  validateLoginInput,
  validateProfileInput,
} = require('../utils/validators');

const router = express.Router();

router.post('/register', optionalAuth, (req, res, next) => {
  try {
    const { isValid, errors, data } = validateRegisterInput(req.body);
    if (!isValid) {
      throw new AppError(400, 'Please correct the highlighted registration fields.', errors);
    }

    const existing = queryOne('SELECT id FROM users WHERE email = ?', [data.email]);
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.', {
        email: 'This email is already registered. Try signing in.',
      });
    }

    const passwordHash = bcrypt.hashSync(data.password, 10);
    const result = run(
      'INSERT INTO users (name, email, password_hash, phone) VALUES (?, ?, ?, ?)',
      [data.name, data.email, passwordHash, data.phone]
    );

    const newUser = queryOne(`SELECT ${USER_PUBLIC_COLUMNS} FROM users WHERE id = ?`, [
      result.lastInsertRowid,
    ]);

    mergeGuestCartToUser(req.guestSessionId, newUser.id);
    const token = signToken(newUser);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Welcome to MODAVÉ.',
      user: newUser,
      token,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', optionalAuth, (req, res, next) => {
  try {
    const { isValid, errors, data } = validateLoginInput(req.body);
    if (!isValid) {
      throw new AppError(400, 'Please enter valid login credentials.', errors);
    }

    const userRow = queryOne('SELECT * FROM users WHERE email = ?', [data.email]);
    if (!userRow || !bcrypt.compareSync(data.password, userRow.password_hash)) {
      throw new AppError(401, 'Invalid email or password.');
    }

    mergeGuestCartToUser(req.guestSessionId, userRow.id);
    const user = queryOne(`SELECT ${USER_PUBLIC_COLUMNS} FROM users WHERE id = ?`, [userRow.id]);
    const token = signToken(user);
    setAuthCookie(res, token);

    res.json({
      success: true,
      message: `Welcome back, ${user.name.split(' ')[0]}.`,
      user,
      token,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'You have been signed out safely.',
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

router.put('/profile', requireAuth, (req, res, next) => {
  try {
    const { isValid, errors, data } = validateProfileInput(req.body);
    if (!isValid) {
      throw new AppError(400, 'Please fix the highlighted profile fields.', errors);
    }

    run(
      `UPDATE users
       SET name = ?, phone = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?, pincode = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        data.name,
        data.phone,
        data.address_line1,
        data.address_line2,
        data.city,
        data.state,
        data.pincode,
        req.user.id,
      ]
    );

    const updatedUser = queryOne(`SELECT ${USER_PUBLIC_COLUMNS} FROM users WHERE id = ?`, [
      req.user.id,
    ]);

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/password', requireAuth, (req, res, next) => {
  try {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    const errors = {};
    if (!currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }
    if (!newPassword || newPassword.length < 8) {
      errors.newPassword = 'New password must be at least 8 characters.';
    } else if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      errors.newPassword = 'New password must include uppercase, lowercase, and a number.';
    }

    if (Object.keys(errors).length > 0) {
      throw new AppError(400, 'Invalid password input.', errors);
    }

    const userRow = queryOne('SELECT id, password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!userRow || !bcrypt.compareSync(currentPassword, userRow.password_hash)) {
      throw new AppError(401, 'Current password is incorrect.', {
        currentPassword: 'Current password does not match.',
      });
    }

    const nextHash = bcrypt.hashSync(newPassword, 10);
    run("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?", [
      nextHash,
      req.user.id,
    ]);

    res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
