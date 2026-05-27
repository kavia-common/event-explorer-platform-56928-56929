import React from "react";
import { useParams } from "react-router-dom";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { AuthAPI, SocialAPI } from "../api/endpoints";
import { useAuth } from "../hooks/useAuth";

export function ProfilePage() {
  const { userId } = useParams();
  const { user: me, refreshMe } = useAuth();
  const [profile, setProfile] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      setError("");
      try {
        const meRes = await AuthAPI.me();
        if (mounted) {
          setProfile(userId === "me" ? meRes : { id: userId, name: `User ${userId}` });
        }
      } catch (e) {
        if (mounted) setError(e?.message || "Failed to load profile");
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [userId]);

  const follow = async () => {
    setBusy(true);
    try {
      await SocialAPI.follow(profile?.id);
      await refreshMe();
    } finally {
      setBusy(false);
    }
  };

  const unfollow = async () => {
    setBusy(true);
    try {
      await SocialAPI.unfollow(profile?.id);
      await refreshMe();
    } finally {
      setBusy(false);
    }
  };

  const isMe = userId === "me" || profile?.id === me?.id;

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -0.4 }}>
          {profile?.name || me?.name || "Profile"}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          {profile?.email || me?.email || ""}
        </Typography>

        {error && (
          <Typography variant="body2" sx={{ color: "error.main", mt: 1 }}>
            {error}
          </Typography>
        )}

        <Box sx={{ mt: 2 }}>
          {!isMe && (
            <Stack direction="row" spacing={1}>
              <Button variant="contained" disabled={busy} onClick={follow}>
                Follow
              </Button>
              <Button variant="outlined" disabled={busy} onClick={unfollow}>
                Unfollow
              </Button>
            </Stack>
          )}
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Activity
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
          Feed and activity wiring is available via backend endpoints. This UI will
          populate as the backend exposes richer profile/activity APIs.
        </Typography>
      </Paper>
    </Stack>
  );
}
