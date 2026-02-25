import React from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Dashboard,
  People,
  MedicalServices,
  Business,
  Event,
  AccountCircle,
  Logout,
  Assignment,
  Receipt,
  Person,
  AdminPanelSettings,
  LocalHospital,
  Assessment,
  Medication,
} from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'

const drawerWidth = 240

const getMenuItemsByRole = (role) => {
  const baseItems = [
    { text: 'Profile', icon: <AccountCircle />, path: '/profile' },
  ]

  const roleBasedItems = {
    'ROLE_ADMIN': [
      { text: 'Admin Dashboard', icon: <AdminPanelSettings />, path: '/admin-dashboard' },
      { text: 'Patient Management', icon: <People />, path: '/patients' },
      { text: 'Patient Registration', icon: <Person />, path: '/patient-registration' },
      { text: 'Doctors', icon: <MedicalServices />, path: '/doctors' },
      { text: 'Departments', icon: <Business />, path: '/departments' },
      { text: 'Appointments', icon: <Event />, path: '/appointments' },
      { text: 'Medical Records', icon: <Assignment />, path: '/medical-records' },
      { text: 'Billing', icon: <Receipt />, path: '/billing' },
    ],
    'ROLE_DOCTOR': [
      { text: 'Doctor Dashboard', icon: <LocalHospital />, path: '/doctor-dashboard' },
      { text: 'Appointments', icon: <Event />, path: '/appointments' },
      { text: 'Medical Records', icon: <Assignment />, path: '/medical-records' },
      { text: 'Patients', icon: <People />, path: '/patients' },
    ],
    'ROLE_PATIENT': [
      { text: 'Patient Dashboard', icon: <Person />, path: '/patient-dashboard' },
      { text: 'Appointments', icon: <Event />, path: '/appointments' },
      { text: 'Doctors', icon: <MedicalServices />, path: '/doctors' },
      { text: 'Departments', icon: <Business />, path: '/departments' },
    ],
    'ROLE_RECEPTIONIST': [
      { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
      { text: 'Patient Management', icon: <People />, path: '/patients' },
      { text: 'Patient Registration', icon: <Person />, path: '/patient-registration' },
      { text: 'Doctors', icon: <MedicalServices />, path: '/doctors' },
      { text: 'Departments', icon: <Business />, path: '/departments' },
      { text: 'Appointments', icon: <Event />, path: '/appointments' },
      { text: 'Billing', icon: <Receipt />, path: '/billing' },
    ]
  }

  return [...(roleBasedItems[role] || []), ...baseItems]
}

const Layout = () => {
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [anchorEl, setAnchorEl] = React.useState(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleProfileMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    handleProfileMenuClose()
  }

  const handleProfile = () => {
    navigate('/profile')
    handleProfileMenuClose()
  }

  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          Hospital Management
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {getMenuItemsByRole(user?.role).map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              component={Link}
              to={item.path}
              selected={location.pathname === item.path}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Hospital Management System
          </Typography>
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleProfileMenuOpen}
            color="inherit"
          >
            <Avatar sx={{ bgcolor: 'secondary.main' }}>
              {user?.username?.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
          >
            <MenuItem onClick={handleProfile}>
              <ListItemIcon>
                <AccountCircle fontSize="small" />
              </ListItemIcon>
              Profile
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}

export default Layout
