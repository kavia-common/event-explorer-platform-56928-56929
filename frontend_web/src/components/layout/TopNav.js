import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  IconButton,
  Link,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import NotificationsIcon from "@mui/icons-material/Notifications";
import MenuIcon from "@mui/icons-material/Menu";
import { useAuth } from "../../hooks/useAuth";
import { SocialAPI } from "../../api/endpoints";

export function TopNav({
  onOpenCreate,
  onOpenNotifications,
  onOpenMobileMenu,
  showMobileMenuButton,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const notifs = await SocialAPI.notifications();
        const items = Array.isArray(notifs) ? notifs : notifs?.items || [];
        const unread = items.filter((n) => !n.read && !n.is_read).length;
        if (mounted) setUnreadCount(unread);
      } catch {
        // ignore
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: "background.paper",
        color: "text.primary",
        borderBottom: "1px solid rgba(17,24,39,0.08)",
      }}
    >
      <Toolbar sx={{ gap: 1 }}>
        {showMobileMenuButton && (
          <IconButton onClick={onOpenMobileMenu} aria-label="open menu">
            <MenuIcon />
          </IconButton>
        )}

        <Link
          component={RouterLink}
          to="/discover"
          underline="none"
          sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 2,
              bgcolor: "primary.main",
            }}
          />
          <Typography variant="h6" sx={{ letterSpacing: -0.3 }}>
            Event Explorer
          </Typography>
        </Link>

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            onClick={onOpenCreate}
            variant="contained"
            startIcon={<AddIcon />}
            size="small"
          >
            Create
          </Button>

          <IconButton onClick={onOpenNotifications} aria-label="notifications">
            <Badge color="error" badgeContent={unreadCount} max={99}>
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <Button
            variant="text"
            onClick={() => navigate(`/profile/${user?.id || "me"}`)}
            sx={{ color: "text.primary" }}
            startIcon={
              <Avatar
                sx={{ width: 24, height: 24, bgcolor: "secondary.main" }}
              >
                {(user?.name || user?.email || "U").slice(0, 1).toUpperCase()}
              </Avatar>
            }
          >
            {user?.name || "Profile"}
          </Button>

          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Logout
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
