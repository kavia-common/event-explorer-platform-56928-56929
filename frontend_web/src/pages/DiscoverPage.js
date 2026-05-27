import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Divider,
  Grid,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import MapIcon from "@mui/icons-material/Map";
import ViewListIcon from "@mui/icons-material/ViewList";
import { EventsAPI } from "../api/endpoints";
import { EventCard } from "../components/events/EventCard";
import { EventsMap } from "../components/events/EventsMap";

function useQueryParams() {
  const { search } = useLocation();
  return React.useMemo(() => new URLSearchParams(search), [search]);
}

export function DiscoverPage() {
  const qp = useQueryParams();
  const navigate = useNavigate();
  const [view, setView] = React.useState("split");
  const [events, setEvents] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const q = qp.get("q") || "";
  const tag = qp.get("tag") || "";

  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await EventsAPI.list({ q, tag });
        const items = Array.isArray(res) ? res : res?.items || res?.events || [];
        if (mounted) setEvents(items);
      } catch (e) {
        if (mounted) setError(e?.message || "Failed to load events");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [q, tag]);

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", md: "center" }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -0.4 }}>
            Discover events
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            Browse nearby and trending events. Use the sidebar for filters.
          </Typography>
        </Box>

        <ToggleButtonGroup
          value={view}
          exclusive
          onChange={(_, v) => v && setView(v)}
          size="small"
        >
          <ToggleButton value="split">
            <MapIcon fontSize="small" />
            <Box sx={{ width: 6 }} />
            Split
          </ToggleButton>
          <ToggleButton value="map">
            <MapIcon fontSize="small" />
            <Box sx={{ width: 6 }} />
            Map
          </ToggleButton>
          <ToggleButton value="list">
            <ViewListIcon fontSize="small" />
            <Box sx={{ width: 6 }} />
            List
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>
            Active filters:
          </Typography>
          {q ? <Typography variant="subtitle2">q="{q}"</Typography> : null}
          {tag ? <Typography variant="subtitle2">tag="{tag}"</Typography> : null}
          <Box sx={{ flex: 1 }} />
          {(q || tag) && (
            <Button
              size="small"
              onClick={() => navigate("/discover")}
              variant="text"
            >
              Clear
            </Button>
          )}
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        {(view === "split" || view === "map") && (
          <Grid item xs={12} lg={view === "split" ? 7 : 12}>
            <Paper sx={{ height: { xs: 360, lg: view === "split" ? 560 : 620 } }}>
              <EventsMap
                events={events}
                onSelect={(id) => navigate(`/events/${id}`)}
              />
            </Paper>
          </Grid>
        )}

        {(view === "split" || view === "list") && (
          <Grid item xs={12} lg={view === "split" ? 5 : 12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Results
              </Typography>
              <Divider sx={{ my: 1.5 }} />

              {loading ? (
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Loading events…
                </Typography>
              ) : error ? (
                <Typography variant="body2" sx={{ color: "error.main" }}>
                  {error}
                </Typography>
              ) : events.length === 0 ? (
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  No events found.
                </Typography>
              ) : (
                <Stack spacing={1.5}>
                  {events.map((ev) => (
                    <EventCard
                      key={ev.id || ev.event_id || ev.slug}
                      event={ev}
                      onOpen={() =>
                        navigate(
                          `/events/${ev.id || ev.event_id || ev.slug}`
                        )
                      }
                    />
                  ))}
                </Stack>
              )}
            </Paper>
          </Grid>
        )}
      </Grid>
    </Stack>
  );
}
