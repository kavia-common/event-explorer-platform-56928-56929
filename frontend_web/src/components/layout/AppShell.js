import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { TopNav } from "./TopNav";
import { Sidebar } from "./Sidebar";
import { CreateEventModal } from "../modals/CreateEventModal";
import { NotificationsModal } from "../modals/NotificationsModal";
import { AuthProvider } from "../../hooks/useAuth";

const drawerWidth = 320;

export function AppShell() {
  const isLgUp = useMediaQuery((theme) => theme.breakpoints.up("lg"));
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const navigate = useNavigate();

  const toggleMobile = () => setMobileOpen((v) => !v);

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar sx={{ px: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1 }}>
          <Typography variant="h6">Explorer</Typography>
        </Stack>
      </Toolbar>
      <Divider />
      <Sidebar
        onNavigate={(path) => {
          navigate(path);
          setMobileOpen(false);
        }}
      />
    </Box>
  );

  return (
    <AuthProvider>
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <TopNav
          onOpenCreate={() => setCreateOpen(true)}
          onOpenNotifications={() => setNotifOpen(true)}
          onOpenMobileMenu={toggleMobile}
          showMobileMenuButton={!isLgUp}
        />

        <Box
          component="nav"
          sx={{ width: { lg: drawerWidth }, flexShrink: { lg: 0 } }}
          aria-label="sidebar navigation"
        >
          {!isLgUp ? (
            <Drawer
              variant="temporary"
              open={mobileOpen}
              onClose={toggleMobile}
              ModalProps={{ keepMounted: true }}
              sx={{
                display: { xs: "block", lg: "none" },
                "& .MuiDrawer-paper": {
                  boxSizing: "border-box",
                  width: drawerWidth,
                },
              }}
            >
              {drawer}
            </Drawer>
          ) : (
            <Drawer
              variant="permanent"
              open
              sx={{
                display: { xs: "none", lg: "block" },
                "& .MuiDrawer-paper": {
                  boxSizing: "border-box",
                  width: drawerWidth,
                },
              }}
            >
              {drawer}
            </Drawer>
          )}
        </Box>

        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            p: { xs: 2, md: 3 },
            pt: { xs: 10, md: 11 },
          }}
        >
          <Outlet />
        </Box>

        {/* Mobile quick menu button (optional redundancy) */}
        {!isLgUp && (
          <IconButton
            onClick={toggleMobile}
            aria-label="open sidebar"
            sx={{
              position: "fixed",
              left: 12,
              bottom: 12,
              bgcolor: "background.paper",
              border: "1px solid rgba(17,24,39,0.12)",
              boxShadow: 2,
            }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <CreateEventModal open={createOpen} onClose={() => setCreateOpen(false)} />
        <NotificationsModal open={notifOpen} onClose={() => setNotifOpen(false)} />
      </Box>
    </AuthProvider>
  );
}
