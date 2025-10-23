const { pool } = require("../config/database");
const { v4: uuidv4 } = require("uuid");

// Session model functions
class SessionModel {
  // Create a new session
  static async create(userId, refreshToken, expiresAt) {
    const sessionId = uuidv4();
    const query = `
      INSERT INTO user_sessions (session_id, user_id, refresh_token, expires_at)
      VALUES ($1, $2, $3, $4)
      RETURNING session_id, user_id, issued_at, expires_at
    `;
    const result = await pool.query(query, [sessionId, userId, refreshToken, expiresAt]);
    return result.rows[0];
  }

  // Find session by refresh token
  static async findByRefreshToken(refreshToken) {
    const query = `
      SELECT session_id, user_id, refresh_token, issued_at, expires_at
      FROM user_sessions
      WHERE refresh_token = $1 AND expires_at > NOW()
    `;
    const result = await pool.query(query, [refreshToken]);
    return result.rows[0];
  }

  // Find session by user ID
  static async findByUserId(userId) {
    const query = `
      SELECT session_id, user_id, refresh_token, issued_at, expires_at
      FROM user_sessions
      WHERE user_id = $1 AND expires_at > NOW()
      ORDER BY issued_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  // Delete session by refresh token
  static async deleteByRefreshToken(refreshToken) {
    const query = "DELETE FROM user_sessions WHERE refresh_token = $1 RETURNING session_id";
    const result = await pool.query(query, [refreshToken]);
    return result.rows[0];
  }

  // Delete all sessions for a user (logout from all devices)
  static async deleteAllByUserId(userId) {
    const query = "DELETE FROM user_sessions WHERE user_id = $1";
    await pool.query(query, [userId]);
  }

  // Clean up expired sessions
  static async cleanupExpired() {
    const query = "DELETE FROM user_sessions WHERE expires_at <= NOW()";
    const result = await pool.query(query);
    return result.rowCount;
  }

  // Update session expiry
  static async updateExpiry(sessionId, newExpiry) {
    const query = `
      UPDATE user_sessions
      SET expires_at = $1
      WHERE session_id = $2
      RETURNING session_id, user_id, issued_at, expires_at
    `;
    const result = await pool.query(query, [newExpiry, sessionId]);
    return result.rows[0];
  }
}

module.exports = SessionModel;
