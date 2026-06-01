// controllers/requestController.js
const db                = require('../config/db');
const { validateTransition, getAvailableTransitions } = require('../services/workflowService');

// ── Helper: fetch single request or 404 ──────────────────────
const findRequest = async (id) => {
  const [rows] = await db.execute(
    `SELECT r.*, u.name AS requester_name, u.email AS requester_email
     FROM requests r
     JOIN users u ON u.id = r.user_id
     WHERE r.id = ?`,
    [id]
  );
  return rows[0] || null;
};

// ── POST /api/requests ────────────────────────────────────────
const createRequest = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;
    const userId = req.user.id;

    const [result] = await db.execute(
      `INSERT INTO requests (title, description, category, priority, status, user_id)
       VALUES (?, ?, ?, ?, 'Submitted', ?)`,
      [title, description, category, priority, userId]
    );

    // Log creation
    await db.execute(
      `INSERT INTO request_logs (request_id, old_status, new_status, changed_by, role, comment)
       VALUES (?, NULL, 'Submitted', ?, ?, 'Request created')`,
      [result.insertId, userId, req.user.role]
    );

    const request = await findRequest(result.insertId);
    res.status(201).json({ message: 'Request created successfully.', request });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/requests (Admin: all; Manager: all) ──────────────
const getAllRequests = async (req, res, next) => {
  try {
    const { status, category, priority, from, to, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where  = [];
    let params = [];

    if (status)   { where.push('r.status = ?');   params.push(status); }
    if (category) { where.push('r.category = ?');  params.push(category); }
    if (priority) { where.push('r.priority = ?');  params.push(priority); }
    if (from)     { where.push('r.created_at >= ?'); params.push(from); }
    if (to)       { where.push('r.created_at <= ?'); params.push(to + ' 23:59:59'); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [rows] = await db.execute(
      `SELECT r.*, u.name AS requester_name, u.email AS requester_email
       FROM requests r
       JOIN users u ON u.id = r.user_id
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [countRows] = await db.execute(
      `SELECT COUNT(*) AS total FROM requests r ${whereClause}`,
      params
    );

    res.json({
      requests: rows,
      pagination: {
        total: countRows[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(countRows[0].total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/my-requests (User: own requests) ─────────────────
const getMyRequests = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.execute(
      `SELECT * FROM requests WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );

    // Summary stats
    const stats = {
      total:              rows.length,
      Submitted:          rows.filter(r => r.status === 'Submitted').length,
      Approved:           rows.filter(r => r.status === 'Approved').length,
      Rejected:           rows.filter(r => r.status === 'Rejected').length,
      'Needs Clarification': rows.filter(r => r.status === 'Needs Clarification').length,
      Closed:             rows.filter(r => r.status === 'Closed').length,
      Reopened:           rows.filter(r => r.status === 'Reopened').length,
    };

    res.json({ requests: rows, stats });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/requests/:id ─────────────────────────────────────
const getRequestById = async (req, res, next) => {
  try {
    const request = await findRequest(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found.' });

    // Users can only see their own requests
    if (req.user.role === 'User' && request.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    // Attach available transitions for this user
    const available = getAvailableTransitions(request.status, req.user.role);
    res.json({ request, availableTransitions: available });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/requests/:id/status ───────────────────────────
const updateRequestStatus = async (req, res, next) => {
  try {
    const { id }     = req.params;
    const { status: newStatus, comment } = req.body;
    const { role, id: userId } = req.user;

    const request = await findRequest(id);
    if (!request) return res.status(404).json({ message: 'Request not found.' });

    // Users can only update their own requests (resubmit after clarification)
    if (role === 'User' && request.user_id !== userId) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const { valid, message } = validateTransition(request.status, newStatus, role);
    if (!valid) {
      return res.status(400).json({ message: message || 'Invalid status transition.' });
    }

    // Update status
    await db.execute(
      `UPDATE requests SET status = ?, updated_at = NOW() WHERE id = ?`,
      [newStatus, id]
    );

    // Audit log
    await db.execute(
      `INSERT INTO request_logs (request_id, old_status, new_status, changed_by, role, comment)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, request.status, newStatus, userId, role, comment || null]
    );

    const updated = await findRequest(id);
    res.json({ message: `Status updated to "${newStatus}".`, request: updated });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/requests/:id/logs ────────────────────────────────
const getRequestLogs = async (req, res, next) => {
  try {
    const { id } = req.params;

    const request = await findRequest(id);
    if (!request) return res.status(404).json({ message: 'Request not found.' });

    if (req.user.role === 'User' && request.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const [logs] = await db.execute(
      `SELECT rl.*, u.name AS changed_by_name, u.email AS changed_by_email
       FROM request_logs rl
       JOIN users u ON u.id = rl.changed_by
       WHERE rl.request_id = ?
       ORDER BY rl.created_at ASC`,
      [id]
    );

    res.json({ logs, request });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/dashboard/stats (Admin) ─────────────────────────
const getDashboardStats = async (req, res, next) => {
  try {
    const [stats] = await db.execute(
      `SELECT
        COUNT(*) AS total,
        SUM(status = 'Submitted')            AS submitted,
        SUM(status = 'Approved')             AS approved,
        SUM(status = 'Rejected')             AS rejected,
        SUM(status = 'Needs Clarification')  AS needs_clarification,
        SUM(status = 'Closed')               AS closed,
        SUM(status = 'Reopened')             AS reopened
       FROM requests`
    );

    const [byCategory] = await db.execute(
      `SELECT category, COUNT(*) AS count FROM requests GROUP BY category`
    );

    const [byPriority] = await db.execute(
      `SELECT priority, COUNT(*) AS count FROM requests GROUP BY priority`
    );

    const [recent] = await db.execute(
      `SELECT r.*, u.name AS requester_name
       FROM requests r JOIN users u ON u.id = r.user_id
       ORDER BY r.updated_at DESC LIMIT 5`
    );

    res.json({ stats: stats[0], byCategory, byPriority, recentActivity: recent });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createRequest,
  getAllRequests,
  getMyRequests,
  getRequestById,
  updateRequestStatus,
  getRequestLogs,
  getDashboardStats,
};
