import { api } from "./client";

/**
 * Best-effort endpoint wrapper.
 * The backend_api may expose different route names; we try common patterns.
 */

async function tryPaths(method, paths, payload, config) {
  let lastErr = null;
  for (const p of paths) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const res = await api.request({
        method,
        url: p,
        data: payload,
        ...(config || {}),
      });
      return res.data;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("No endpoint matched");
}

export const AuthAPI = {
  // PUBLIC_INTERFACE
  async login({ email, password }) {
    /** Login user and return {token, user} if supported by backend. */
    return tryPaths("post", ["/auth/login", "/login", "/api/auth/login"], {
      email,
      password,
    });
  },

  // PUBLIC_INTERFACE
  async register({ name, email, password }) {
    /** Register user and return created user / token. */
    return tryPaths(
      "post",
      ["/auth/register", "/register", "/api/auth/register", "/auth/signup"],
      { name, email, password }
    );
  },

  // PUBLIC_INTERFACE
  async me() {
    /** Fetch current user profile (requires auth). */
    return tryPaths("get", ["/auth/me", "/me", "/api/users/me"]);
  },
};

export const EventsAPI = {
  // PUBLIC_INTERFACE
  async list(params) {
    /** List events with optional filtering params. */
    return tryPaths("get", ["/events", "/api/events"], null, { params });
  },

  // PUBLIC_INTERFACE
  async get(eventId) {
    /** Get event details. */
    return tryPaths("get", [`/events/${eventId}`, `/api/events/${eventId}`]);
  },

  // PUBLIC_INTERFACE
  async create(payload) {
    /** Create event. */
    return tryPaths("post", ["/events", "/api/events"], payload);
  },

  // PUBLIC_INTERFACE
  async update(eventId, payload) {
    /** Update event. */
    return tryPaths(
      "put",
      [`/events/${eventId}`, `/api/events/${eventId}`],
      payload
    );
  },

  // PUBLIC_INTERFACE
  async rsvp(eventId, status) {
    /** RSVP to event (status: going|interested|not_going). */
    return tryPaths(
      "post",
      [
        `/events/${eventId}/rsvp`,
        `/api/events/${eventId}/rsvp`,
        `/events/${eventId}/attend`,
      ],
      { status }
    );
  },

  // PUBLIC_INTERFACE
  async attendees(eventId) {
    /** List attendees. */
    return tryPaths("get", [
      `/events/${eventId}/attendees`,
      `/api/events/${eventId}/attendees`,
    ]);
  },

  // PUBLIC_INTERFACE
  async comments(eventId) {
    /** Get event comments. */
    return tryPaths("get", [
      `/events/${eventId}/comments`,
      `/api/events/${eventId}/comments`,
    ]);
  },

  // PUBLIC_INTERFACE
  async addComment(eventId, body) {
    /** Add a comment to event. */
    return tryPaths(
      "post",
      [`/events/${eventId}/comments`, `/api/events/${eventId}/comments`],
      { body }
    );
  },

  // PUBLIC_INTERFACE
  async like(eventId) {
    /** Like an event. */
    return tryPaths("post", [`/events/${eventId}/like`, `/api/events/${eventId}/like`]);
  },

  // PUBLIC_INTERFACE
  async report(eventId, reason) {
    /** Report/moderate an event. */
    return tryPaths(
      "post",
      [`/events/${eventId}/report`, `/api/events/${eventId}/report`],
      { reason }
    );
  },
};

export const SocialAPI = {
  // PUBLIC_INTERFACE
  async feed() {
    /** Fetch user feed. */
    return tryPaths("get", ["/feed", "/api/feed"]);
  },

  // PUBLIC_INTERFACE
  async shareToFeed(eventId, message) {
    /** Share event to feed with optional message. */
    return tryPaths("post", ["/feed/share", "/api/feed/share"], {
      event_id: eventId,
      message,
    });
  },

  // PUBLIC_INTERFACE
  async follow(userId) {
    /** Follow user. */
    return tryPaths(
      "post",
      [`/users/${userId}/follow`, `/api/users/${userId}/follow`]
    );
  },

  // PUBLIC_INTERFACE
  async unfollow(userId) {
    /** Unfollow user. */
    return tryPaths(
      "post",
      [`/users/${userId}/unfollow`, `/api/users/${userId}/unfollow`]
    );
  },

  // PUBLIC_INTERFACE
  async notifications() {
    /** List notifications. */
    return tryPaths("get", ["/notifications", "/api/notifications"]);
  },

  // PUBLIC_INTERFACE
  async markNotificationRead(id) {
    /** Mark a notification read. */
    return tryPaths(
      "post",
      [`/notifications/${id}/read`, `/api/notifications/${id}/read`]
    );
  },
};

export const AdminAPI = {
  // PUBLIC_INTERFACE
  async dashboard() {
    /** Fetch admin dashboard metrics. */
    return tryPaths("get", ["/admin/dashboard", "/api/admin/dashboard"]);
  },

  // PUBLIC_INTERFACE
  async moderationQueue() {
    /** Fetch moderation queue. */
    return tryPaths("get", ["/admin/moderation", "/api/admin/moderation"]);
  },
};
