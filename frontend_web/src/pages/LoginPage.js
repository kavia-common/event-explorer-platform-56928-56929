import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../hooks/useAuth";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [status, setStatus] = React.useState({ loading: false, error: "" });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: "" });
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setStatus({ loading: false, error: err?.message || "Login failed" });
      return;
    }
    setStatus({ loading: false, error: "" });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: 2,
        bgcolor: "background.default",
      }}
    >
      <Paper sx={{ p: 3, width: "100%", maxWidth: 440 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -0.4 }}>
          Sign in
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          Welcome back to Event Explorer.
        </Typography>

        <Stack component="form" onSubmit={submit} spacing={2} sx={{ mt: 2 }}>
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {status.error && (
            <Typography variant="body2" sx={{ color: "error.main" }}>
              {status.error}
            </Typography>
          )}

          <Button type="submit" variant="contained" disabled={status.loading}>
            {status.loading ? "Signing in…" : "Sign in"}
          </Button>

          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            New here?{" "}
            <Link component={RouterLink} to="/register">
              Create an account
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
