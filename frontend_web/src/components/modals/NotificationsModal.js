import React from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { SocialAPI } from "../../api/endpoints";

export function NotificationsModal({ open, onClose }) {
  const [items, setItems] = React.useState([]);
  const [status, setStatus] = React.useState({ loading: false, error: "" });

  const load = React.useCallback(async () => {
    setStatus({ loading: true, error: "" });
    try {
      const res = await SocialAPI.notifications();
      setItems(Array.isArray(res) ? res : res?.items || []);
      setStatus({ loading: false, error: "" });
    } catch (e) {
      setStatus({ loading: false, error: e?.message || "Failed to load notifications" });
    }
  }, []);

  React.useEffect(() => {
    if (open) load();
  }, [open, load]);

  const markRead = async (id) => {
    try {
      await SocialAPI.markNotificationRead(id);
      await load();
    } catch {
      // ignore
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800 }}>Notifications</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          {status.error && (
            <Typography variant="body2" sx={{ color: "error.main" }}>
              {status.error}
            </Typography>
          )}

          {status.loading ? (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Loading…
            </Typography>
          ) : items.length === 0 ? (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              No notifications.
            </Typography>
          ) : (
            items.slice(0, 50).map((n, idx) => {
              const id = n?.id || idx;
              const title = n?.title || n?.type || "Notification";
              const body = n?.body || n?.message || "";
              const isRead = Boolean(n?.read || n?.is_read);
              return (
                <Paper key={id} variant="outlined" sx={{ p: 1.5 }}>
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {title}
                      </Typography>
                      {body && (
                        <Typography variant="body2" sx={{ mt: 0.25 }}>
                          {body}
                        </Typography>
                      )}
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        {n?.created_at || n?.time || ""}
                      </Typography>
                    </Box>

                    {!isRead && (
                      <Button size="small" onClick={() => markRead(id)}>
                        Mark read
                      </Button>
                    )}
                  </Stack>
                </Paper>
              );
            })
          )}

          <Divider />
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button onClick={onClose} variant="contained">
              Close
            </Button>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
