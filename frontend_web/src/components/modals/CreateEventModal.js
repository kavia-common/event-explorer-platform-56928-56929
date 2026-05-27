import React from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { EventsAPI } from "../../api/endpoints";

export function CreateEventModal({ open, onClose, initialEvent }) {
  const isEdit = Boolean(initialEvent?.id);

  const [title, setTitle] = React.useState(initialEvent?.title || "");
  const [description, setDescription] = React.useState(
    initialEvent?.description || ""
  );
  const [locationName, setLocationName] = React.useState(
    initialEvent?.location_name || ""
  );
  const [lat, setLat] = React.useState(
    initialEvent?.lat ?? initialEvent?.latitude ?? ""
  );
  const [lng, setLng] = React.useState(
    initialEvent?.lng ??
      initialEvent?.lon ??
      initialEvent?.longitude ??
      ""
  );
  const [startAt, setStartAt] = React.useState(
    initialEvent?.start_time ? new Date(initialEvent.start_time) : new Date()
  );
  const [tags, setTags] = React.useState(
    Array.isArray(initialEvent?.tags) ? initialEvent.tags.join(", ") : ""
  );
  const [status, setStatus] = React.useState({ loading: false, error: "" });

  React.useEffect(() => {
    if (!open) return;
    setTitle(initialEvent?.title || "");
    setDescription(initialEvent?.description || "");
    setLocationName(initialEvent?.location_name || "");
    setLat(initialEvent?.lat ?? initialEvent?.latitude ?? "");
    setLng(
      initialEvent?.lng ??
        initialEvent?.lon ??
        initialEvent?.longitude ??
        ""
    );
    setStartAt(
      initialEvent?.start_time ? new Date(initialEvent.start_time) : new Date()
    );
    setTags(Array.isArray(initialEvent?.tags) ? initialEvent.tags.join(", ") : "");
    setStatus({ loading: false, error: "" });
  }, [open, initialEvent]);

  const submit = async () => {
    setStatus({ loading: true, error: "" });
    const payload = {
      title,
      description,
      location_name: locationName,
      lat: lat === "" ? undefined : Number(lat),
      lng: lng === "" ? undefined : Number(lng),
      start_time: startAt ? startAt.toISOString() : undefined,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (isEdit) {
        await EventsAPI.update(initialEvent.id, payload);
      } else {
        await EventsAPI.create(payload);
      }
      onClose && onClose();
    } catch (e) {
      setStatus({ loading: false, error: e?.message || "Failed to save event" });
      return;
    }
    setStatus({ loading: false, error: "" });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 800 }}>
        {isEdit ? "Edit event" : "Create event"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <TextField
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={5}>
              <DateTimePicker
                label="Start time"
                value={startAt}
                onChange={(v) => setStartAt(v)}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Grid>
          </Grid>

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            minRows={3}
            fullWidth
          />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Location name"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <TextField
                label="Lat"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                fullWidth
                inputProps={{ inputMode: "decimal" }}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <TextField
                label="Lng"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                fullWidth
                inputProps={{ inputMode: "decimal" }}
              />
            </Grid>
          </Grid>

          <TextField
            label="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            fullWidth
          />

          {status.error && (
            <Typography variant="body2" sx={{ color: "error.main" }}>
              {status.error}
            </Typography>
          )}

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
            <Button onClick={onClose} variant="text">
              Cancel
            </Button>
            <Button onClick={submit} variant="contained" disabled={status.loading}>
              {status.loading ? "Saving…" : "Save"}
            </Button>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
