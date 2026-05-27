import React from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShareIcon from "@mui/icons-material/Share";
import FlagIcon from "@mui/icons-material/Flag";
import { EventsAPI, SocialAPI } from "../../api/endpoints";

function pick(v, fallback = "") {
  return v === undefined || v === null ? fallback : v;
}

export function EventCard({ event, onOpen }) {
  const id = event?.id || event?.event_id || event?.slug;
  const title = pick(event?.title, "Untitled event");
  const when = event?.start_time || event?.starts_at || event?.date || "";
  const where = event?.location_name || event?.venue || event?.city || "";
  const tags = event?.tags || event?.categories || [];

  const [busy, setBusy] = React.useState(false);

  const doAction = async (fn) => {
    if (!id) return;
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper sx={{ p: 1.75 }}>
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 800, lineHeight: 1.2 }}
            noWrap
          >
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            {when ? `When: ${when}` : "When: TBA"}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {where ? `Where: ${where}` : "Where: TBA"}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            sx={{ mt: 1 }}
            flexWrap="wrap"
            useFlexGap
          >
            {(Array.isArray(tags) ? tags : []).slice(0, 3).map((t) => (
              <Chip key={t} size="small" label={t} />
            ))}
          </Stack>

          <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} alignItems="center">
            <Button
              onClick={onOpen}
              size="small"
              variant="contained"
              disabled={!id}
            >
              View
            </Button>
            <Button
              onClick={() => doAction(() => EventsAPI.rsvp(id, "going"))}
              size="small"
              variant="outlined"
              disabled={!id || busy}
            >
              RSVP
            </Button>
          </Stack>
        </Box>

        <Stack direction="column" spacing={0.5}>
          <IconButton
            aria-label="like"
            disabled={!id || busy}
            onClick={() => doAction(() => EventsAPI.like(id))}
          >
            <FavoriteBorderIcon />
          </IconButton>
          <IconButton
            aria-label="share"
            disabled={!id || busy}
            onClick={() =>
              doAction(() => SocialAPI.shareToFeed(id, "Check out this event!"))
            }
          >
            <ShareIcon />
          </IconButton>
          <IconButton
            aria-label="report"
            disabled={!id || busy}
            onClick={() => doAction(() => EventsAPI.report(id, "Inappropriate content"))}
          >
            <FlagIcon />
          </IconButton>
        </Stack>
      </Stack>
    </Paper>
  );
}
