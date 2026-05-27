import React from "react";
import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { SocialAPI } from "../../api/endpoints";

const QUICK_TAGS = ["Music", "Tech", "Food", "Outdoors", "Community", "Sports"];

export function Sidebar({ onNavigate }) {
  const [feed, setFeed] = React.useState([]);
  const [query, setQuery] = React.useState("");
  const [tag, setTag] = React.useState("");

  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await SocialAPI.feed();
        const items = Array.isArray(res) ? res : res?.items || [];
        if (mounted) setFeed(items.slice(0, 8));
      } catch {
        // ignore: feed is optional
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Box sx={{ p: 2, overflow: "auto", flex: 1 }}>
      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Discover filters
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          Search and filter events in the main view.
        </Typography>

        <Stack spacing={1.5} sx={{ mt: 2 }}>
          <TextField
            size="small"
            label="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. jazz, meetup, hiking"
          />

          <TextField
            size="small"
            label="Tag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="optional"
          />

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {QUICK_TAGS.map((t) => (
              <Chip
                key={t}
                label={t}
                clickable
                color={tag === t ? "primary" : "default"}
                onClick={() => setTag((prev) => (prev === t ? "" : t))}
                sx={{ mb: 1 }}
              />
            ))}
          </Stack>

          <Button
            variant="contained"
            onClick={() => {
              const params = new URLSearchParams();
              if (query) params.set("q", query);
              if (tag) params.set("tag", tag);
              onNavigate(`/discover?${params.toString()}`);
            }}
          >
            Apply filters
          </Button>
        </Stack>
      </Paper>

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
        Your feed
      </Typography>
      <Stack spacing={1}>
        {feed.length === 0 ? (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            No feed items yet (or backend feed endpoint not enabled).
          </Typography>
        ) : (
          feed.map((item, idx) => (
            <Paper key={item?.id || idx} sx={{ p: 1.5 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {item?.title || item?.type || "Update"}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {item?.created_at || item?.time || ""}
              </Typography>
              {item?.event_id && (
                <Button
                  size="small"
                  sx={{ mt: 1 }}
                  onClick={() => onNavigate(`/events/${item.event_id}`)}
                >
                  View event
                </Button>
              )}
            </Paper>
          ))
        )}
      </Stack>
    </Box>
  );
}
