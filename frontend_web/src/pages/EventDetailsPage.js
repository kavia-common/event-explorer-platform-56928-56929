import React from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Button,
  Divider,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { EventsAPI } from "../api/endpoints";

export function EventDetailsPage() {
  const { eventId } = useParams();
  const [event, setEvent] = React.useState(null);
  const [attendees, setAttendees] = React.useState([]);
  const [comments, setComments] = React.useState([]);
  const [commentBody, setCommentBody] = React.useState("");
  const [status, setStatus] = React.useState({ loading: true, error: "" });

  const loadAll = React.useCallback(async () => {
    setStatus({ loading: true, error: "" });
    try {
      const ev = await EventsAPI.get(eventId);
      setEvent(ev?.event || ev);

      try {
        const at = await EventsAPI.attendees(eventId);
        setAttendees(Array.isArray(at) ? at : at?.items || at?.attendees || []);
      } catch {
        setAttendees([]);
      }

      try {
        const cm = await EventsAPI.comments(eventId);
        setComments(Array.isArray(cm) ? cm : cm?.items || cm?.comments || []);
      } catch {
        setComments([]);
      }
    } catch (e) {
      setStatus({ loading: false, error: e?.message || "Failed to load event" });
      return;
    }
    setStatus({ loading: false, error: "" });
  }, [eventId]);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const doRSVP = async (next) => {
    await EventsAPI.rsvp(eventId, next);
    await loadAll();
  };

  const submitComment = async () => {
    const body = commentBody.trim();
    if (!body) return;
    await EventsAPI.addComment(eventId, body);
    setCommentBody("");
    await loadAll();
  };

  const report = async () => {
    await EventsAPI.report(eventId, "User reported from event details page");
    await loadAll();
  };

  if (status.loading) {
    return (
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        Loading…
      </Typography>
    );
  }
  if (status.error) {
    return (
      <Typography variant="body2" sx={{ color: "error.main" }}>
        {status.error}
      </Typography>
    );
  }

  const title = event?.title || "Untitled event";
  const description = event?.description || event?.details || "";
  const when = event?.start_time || event?.starts_at || event?.date || "TBA";
  const where = event?.location_name || event?.venue || "TBA";

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -0.4 }}>
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          When: {when} • Where: {where}
        </Typography>
        {description && (
          <Typography variant="body1" sx={{ mt: 2 }}>
            {description}
          </Typography>
        )}

        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button variant="contained" onClick={() => doRSVP("going")}>
            RSVP Going
          </Button>
          <Button variant="outlined" onClick={() => doRSVP("interested")}>
            Interested
          </Button>
          <Button variant="text" color="error" onClick={report}>
            Report
          </Button>
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        <Grid item xs={12} lg={5}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Attendees
            </Typography>
            <Divider sx={{ my: 1.5 }} />
            {attendees.length === 0 ? (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                No attendees yet (or endpoint not enabled).
              </Typography>
            ) : (
              <Stack spacing={1}>
                {attendees.slice(0, 20).map((a, idx) => (
                  <Paper key={a?.id || idx} variant="outlined" sx={{ p: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {a?.name || a?.username || a?.email || "User"}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Comments
            </Typography>
            <Divider sx={{ my: 1.5 }} />
            <Stack spacing={1.25}>
              {comments.length === 0 ? (
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  No comments yet.
                </Typography>
              ) : (
                comments.slice(0, 50).map((c, idx) => (
                  <Paper key={c?.id || idx} variant="outlined" sx={{ p: 1.25 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {c?.author_name || c?.user?.name || "User"}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>
                      {c?.body || c?.text || ""}
                    </Typography>
                  </Paper>
                ))
              )}

              <Divider />
              <TextField
                multiline
                minRows={2}
                label="Add a comment"
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
              />
              <Box>
                <Button variant="contained" onClick={submitComment}>
                  Post comment
                </Button>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
