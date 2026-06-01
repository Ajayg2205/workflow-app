// services/workflowService.js — Core workflow transition engine

/**
 * Defines all valid status transitions per role.
 * Structure: { fromStatus: { toStatus: allowedRole[] } }
 */
const TRANSITIONS = {
  Submitted: {
    Approved:             ['Manager'],
    Rejected:             ['Manager'],
    'Needs Clarification': ['Manager'],
  },
  'Needs Clarification': {
    Submitted: ['User'],
  },
  Approved: {
    Closed: ['Admin'],
  },
  Closed: {
    Reopened: ['Admin'],
  },
  Reopened: {
    Approved:             ['Manager'],
    Rejected:             ['Manager'],
    'Needs Clarification': ['Manager'],
  },
  Rejected: {
    // Terminal — no transitions unless Admin reopens (handled via Closed->Reopened)
  },
};

/**
 * Check whether a role can transition a request from one status to another.
 * @param {string} currentStatus
 * @param {string} newStatus
 * @param {string} role
 * @returns {{ valid: boolean, message?: string }}
 */
const validateTransition = (currentStatus, newStatus, role) => {
  const fromMap = TRANSITIONS[currentStatus];
  if (!fromMap) {
    return { valid: false, message: `No transitions defined from status "${currentStatus}".` };
  }

  const allowedRoles = fromMap[newStatus];
  if (!allowedRoles) {
    return {
      valid: false,
      message: `Transition from "${currentStatus}" to "${newStatus}" is not allowed.`,
    };
  }

  if (!allowedRoles.includes(role)) {
    return {
      valid: false,
      message: `Your role "${role}" cannot perform this transition. Required: ${allowedRoles.join(' or ')}.`,
    };
  }

  return { valid: true };
};

/**
 * Get all valid next statuses for a given current status and role.
 */
const getAvailableTransitions = (currentStatus, role) => {
  const fromMap = TRANSITIONS[currentStatus] || {};
  return Object.entries(fromMap)
    .filter(([, roles]) => roles.includes(role))
    .map(([status]) => status);
};

module.exports = { validateTransition, getAvailableTransitions, TRANSITIONS };
