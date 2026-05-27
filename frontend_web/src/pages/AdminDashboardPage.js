import React from "react";
import { Box, Divider, Paper, Stack, Typography } from "@mui/material";
import { AdminAPI } from "../api/endpoints";

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = React.useState(null);
  const [queue, setQueue] = React.useState([]);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      setError("");
      try {
        const d = await AdminAPI.dashboard();
        const q = await AdminAPI.moderationQueue().catch(() => []);
        if (!mounted) return;
        setDashboard(d);
        setQueue(Array.isArray(q) ? q : q?.items || []);
      } catch (e) {
        if (mounted) setError(e?.message || "Failed to load admin dashboard");
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -0.4 }}>
          Admin dashboard
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          Moderation and platform overview.
        </Typography>

        {error && (
          <Typography variant="body2" sx={{ color: "error.main", mt: 1.5 }}>
            {error}
          </Typography>
        )}

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Metrics
        </Typography>
        <Box sx={{ mt: 1 }}>
          <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
            {JSON.stringify(dashboard, null, 2)}
          </pre>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Moderation queue
        </Typography>
        <Divider sx={{ my: 1.5 }} />
        {queue.length === 0 ? (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            No queue items (or endpoint not enabled).
          </Typography>
        ) : (
          <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
            {JSON.stringify(queue, null, 2)}
          </pre>
        )}
      </Paper>
    </Stack>
  );
}
