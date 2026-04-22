/**
 * Data validation utilities for contact forms
 * Includes email, phone, and duplicate checking
 */

/**
 * Normalize phone number by removing non-digit characters
 * @param {string} phone - Raw phone input
 * @returns {string} - Digits only
 */
export const normalizePhone = (phone) => {
  return phone.replace(/\D/g, '');
};

/**
 * Format phone number for display (e.g., (123) 456-7890)
 * @param {string} phone - Raw phone input
 * @returns {string} - Formatted phone number
 */
export const formatPhoneDisplay = (phone) => {
  const digits = normalizePhone(phone);
  
  // Format 10-digit US phone
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  
  // Format other lengths (show as groups of 3-4)
  if (digits.length > 10) {
    const groups = [];
    for (let i = 0; i < digits.length; i += 4) {
      groups.push(digits.slice(i, i + 4));
    }
    return groups.join('-');
  }
  
  return digits;
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {string} - Error message or empty string if valid
 */
export const validateEmail = (email) => {
  if (!email?.trim()) {
    return 'Email is required';
  }
  
  const pattern = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  if (!pattern.test(email)) {
    return 'Invalid email format (e.g., user@example.com)';
  }
  
  return '';
};

/**
 * Validate phone format
 * @param {string} phone - Phone number to validate
 * @returns {string} - Error message or empty string if valid
 */
export const validatePhoneFormat = (phone) => {
  if (!phone?.trim()) {
    return 'Phone number is required';
  }
  
  const normalizedPhone = normalizePhone(phone);
  if (normalizedPhone.length !== 10) {
    return 'Phone must be exactly 10 digits';
  }
  
  return '';
};

/**
 * Validate required text field
 * @param {string} value - Field value
 * @param {string} fieldName - Field display name
 * @returns {string} - Error message or empty string if valid
 */
export const validateRequired = (value, fieldName) => {
  if (!value?.trim()) {
    return `${fieldName} is required`;
  }
  return '';
};

/**
 * Check if email format is valid (non-blocking)
 * @param {string} email - Email to check
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  return validateEmail(email) === '';
};

/**
 * Check if phone format is valid (non-blocking)
 * @param {string} phone - Phone to check
 * @returns {boolean}
 */
export const isValidPhoneFormat = (phone) => {
  return validatePhoneFormat(phone) === '';
};

/**
 * Extract useful validation metadata
 * @param {string} phone - Phone number
 * @returns {Object} - Metadata about the phone
 */
export const getPhoneMetadata = (phone) => {
  const normalized = normalizePhone(phone);
  return {
    originalLength: phone.length,
    digitCount: normalized.length,
    formatted: formatPhoneDisplay(phone),
    isValid: normalized.length === 10,
  };
};

/**
 * Sanitize contact data for storage
 * @param {Object} contact - Contact object
 * @returns {Object} - Sanitized contact
 */
export const sanitizeContact = (contact) => {
  return {
    firstName: contact.firstName?.trim() || '',
    lastName: contact.lastName?.trim() || '',
    email: contact.email?.trim().toLowerCase() || '',
    phone: normalizePhone(contact.phone || ''),
    address: contact.address?.trim() || '',
  };
};
