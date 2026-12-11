const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^[1-9]\d{5}$/;

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizePhone(value) {
  const raw = cleanString(value).replace(/[\s\-()]/g, '');
  if (raw.startsWith('+91') && raw.length === 13) return raw.slice(3);
  if (raw.startsWith('91') && raw.length === 12) return raw.slice(2);
  return raw;
}

function validateRegisterInput(body = {}) {
  const errors = {};
  const name = cleanString(body.name);
  const email = cleanString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const phone = body.phone ? normalizePhone(body.phone) : '';

  if (!name || name.length < 2 || name.length > 80) {
    errors.name = 'Full name must be between 2 and 80 characters.';
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password || password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must include uppercase, lowercase, and a number.';
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, password, phone },
  };
}

function validateLoginInput(body = {}) {
  const errors = {};
  const email = cleanString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

function validateProfileInput(body = {}) {
  const errors = {};
  const name = cleanString(body.name);
  const phone = body.phone ? normalizePhone(body.phone) : '';
  const address_line1 = cleanString(body.address_line1);
  const address_line2 = cleanString(body.address_line2);
  const city = cleanString(body.city);
  const state = cleanString(body.state);
  const pincode = cleanString(body.pincode);

  if (!name || name.length < 2 || name.length > 80) {
    errors.name = 'Full name must be between 2 and 80 characters.';
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (pincode && !PINCODE_REGEX.test(pincode)) {
    errors.pincode = 'PIN code must be a valid 6-digit Indian postal code.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, phone, address_line1, address_line2, city, state, pincode },
  };
}

function validateShippingOrderInput(body = {}) {
  const errors = {};
  const shipping_name = cleanString(body.shipping_name);
  const shipping_email = cleanString(body.shipping_email).toLowerCase();
  const shipping_phone = normalizePhone(body.shipping_phone);
  const address_line1 = cleanString(body.address_line1);
  const address_line2 = cleanString(body.address_line2);
  const city = cleanString(body.city);
  const state = cleanString(body.state);
  const pincode = cleanString(body.pincode);
  const payment_method = cleanString(body.payment_method).toUpperCase();
  const save_address = Boolean(body.save_address);

  if (!shipping_name || shipping_name.length < 2) {
    errors.shipping_name = 'Recipient name is required.';
  }
  if (!shipping_email || !EMAIL_REGEX.test(shipping_email)) {
    errors.shipping_email = 'Valid email address is required for order confirmation.';
  }
  if (!shipping_phone || !PHONE_REGEX.test(shipping_phone)) {
    errors.shipping_phone = 'Valid 10-digit mobile number is required for delivery.';
  }
  if (!address_line1 || address_line1.length < 5) {
    errors.address_line1 = 'Complete street address (min 5 characters) is required.';
  }
  if (!city || city.length < 2) {
    errors.city = 'City is required.';
  }
  if (!state || state.length < 2) {
    errors.state = 'State is required.';
  }
  if (!pincode || !PINCODE_REGEX.test(pincode)) {
    errors.pincode = 'Valid 6-digit PIN code is required.';
  }
  if (!['UPI', 'CARD', 'COD'].includes(payment_method)) {
    errors.payment_method = 'Select a valid payment method (UPI, CARD, or COD).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      shipping_name,
      shipping_email,
      shipping_phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      payment_method,
      save_address,
    },
  };
}

module.exports = {
  EMAIL_REGEX,
  PHONE_REGEX,
  PINCODE_REGEX,
  cleanString,
  normalizePhone,
  validateRegisterInput,
  validateLoginInput,
  validateProfileInput,
  validateShippingOrderInput,
};
