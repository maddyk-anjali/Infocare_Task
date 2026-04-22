import { config } from '../config/env';

const API_URL = `${config.apiUrl}/api/contacts`;

// Map backend snake_case fields to frontend camelCase
const toFrontend = (c) => ({
  id:        c.id,
  firstName: c.first_name,
  lastName:  c.last_name,
  email:     c.email,
  phone:     c.phone,
  address:   c.address,
});

// Map frontend camelCase fields to backend snake_case
const toBackend = (c) => ({
  first_name: c.firstName,
  last_name:  c.lastName,
  email:      c.email,
  phone:      c.phone,
  address:    c.address,
});

/**
 * Fetch a paginated list of contacts from the backend.
 *
 * @param {Object} opts
 * @param {string} opts.search  – optional search query
 * @param {number} opts.page    – 1-based page number (default 1)
 * @param {number} opts.limit   – records per page (default 10)
 * @returns {Promise<{ contacts, total, page, pages }>}
 */
export const getContacts = async ({ search = '', page = 1, limit = 10 } = {}) => {
  const params = new URLSearchParams({ page, limit });
  if (search.trim()) params.set('search', search.trim());

  const response = await fetch(`${API_URL}?${params}`);
  if (!response.ok) throw new Error('Failed to fetch contacts');

  const data = await response.json();
  return {
    contacts: data.contacts.map(toFrontend),
    total:    data.total,
    page:     data.page,
    pages:    data.pages,
    limit:    data.limit,
  };
};

/**
 * Create a new contact.
 * @param {Object} contact – camelCase contact data
 * @returns {Promise<{ id, ...contact }>}
 */
export const addContact = async (contact) => {
  const response = await fetch(API_URL, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(toBackend(contact)),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.errors?.[0] || 'Failed to create contact');

  return { id: data.id, ...contact };
};

/**
 * Update an existing contact.
 * @param {number} id      – contact id
 * @param {Object} contact – camelCase updated fields
 */
export const updateContact = async (id, contact) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method:  'PUT',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(toBackend(contact)),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.errors?.[0] || 'Failed to update contact');

  return { id, ...contact };
};

/**
 * Delete a contact by id.
 * @param {number} id
 */
export const deleteContact = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.errors?.[0] || 'Failed to delete contact');
  return true;
};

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
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
};

/**
 * Client-side validation before sending to backend.
 * Returns an object with field-keyed error strings (empty if valid).
 * @param {Object} data - Contact data to validate
 * @param {number} excludeId - Optional contact ID to exclude from duplicate checks
 * @returns {Object} - Validation errors by field
 */
export const validateContact = async (data, excludeId = null) => {
  const errors = {};

  // Required fields
  if (!data.firstName?.trim())  errors.firstName = 'First name is required';
  if (!data.lastName?.trim())   errors.lastName  = 'Last name is required';
  if (!data.address?.trim())    errors.address   = 'Address is required';

  // Email validation
  if (!data.email?.trim()) {
    errors.email = 'Email is required';
  } else {
    const emailPattern = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(data.email)) {
      errors.email = 'Invalid email format (e.g., user@example.com)';
    }
  }

  // Phone validation
  if (!data.phone?.trim()) {
    errors.phone = 'Phone number is required';
  } else {
    const normalizedPhone = normalizePhone(data.phone);
    if (normalizedPhone.length !== 10) {
      errors.phone = 'Phone must be exactly 10 digits';
    }
  }

  // Check for duplicates if no errors yet
  if (Object.keys(errors).length === 0) {
    try {
      const duplicates = await checkDuplicates(data, excludeId);
      Object.assign(errors, duplicates);
    } catch (err) {
      console.warn('Duplicate check failed:', err);
      // Don't block submission if duplicate check fails
    }
  }

  return errors;
};

/**
 * Check for duplicate email, phone, or name in existing contacts
 * @param {Object} data - Contact data
 * @param {number} excludeId - Optional ID to exclude (for updates)
 * @returns {Object} - Duplicate errors if found
 */
export const checkDuplicates = async (data, excludeId = null) => {
  const errors = {};
  
  try {
    // Fetch all contacts to check for duplicates locally
    const { contacts } = await getContacts({ limit: 1000 });
    
    const normalizedNewEmail = data.email.toLowerCase().trim();
    const normalizedNewPhone = normalizePhone(data.phone);
    const normalizedNewFirstName = data.firstName.toLowerCase().trim();
    const normalizedNewLastName = data.lastName.toLowerCase().trim();

    contacts.forEach(contact => {
      // Skip the contact being edited
      if (excludeId && contact.id === excludeId) return;

      // Check name duplicate
      if (
        contact.firstName.toLowerCase().trim() === normalizedNewFirstName &&
        contact.lastName.toLowerCase().trim() === normalizedNewLastName
      ) {
        errors.firstName = `Contact "${contact.firstName} ${contact.lastName}" already exists`;
      }

      // Check email duplicate
      if (contact.email.toLowerCase().trim() === normalizedNewEmail) {
        errors.email = `Email already exists (${contact.firstName} ${contact.lastName})`;
      }

      // Check phone duplicate
      const normalizedContactPhone = normalizePhone(contact.phone);
      if (normalizedContactPhone === normalizedNewPhone) {
        errors.phone = `Phone already exists (${contact.firstName} ${contact.lastName})`;
      }
    });
  } catch (err) {
    console.warn('Could not check duplicates:', err);
  }

  return errors;
};
