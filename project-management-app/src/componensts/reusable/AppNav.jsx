import { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  IconButton, 
  Typography, 
  Box, 
  Drawer, 
  List, 
  useMediaQuery, 
  useTheme 
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";

const AppNav = ({children}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const [mobileOpen, setMobileOpen] = useState(false);


    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    }


    return(
        <>
            <AppBar position="fixed"
                sx={{
                    background: "rgba(255, 255, 255, 0.8)",
                    backdropFilter: "blur(10px)",
                    borderBottom: "1px solid rgba(0, 0, 0, 0.05)",
                    boxShadow: "0 2px 15px rgba(0,0,0,0.03)",
                    color: "#1A332C",
                }}
            >
                 <Toolbar>
                    {isMobile && (
                        <IconButton
                            color="inherit"
                            aria-label="open drawer"
                            edge="start"
                            onClick={handleDrawerToggle}
                            sx={{ mr: 2, color: "#24a754" }}
                        >
                            <MenuIcon />
                        </IconButton>
                    )}
                    {!isMobile && (
                        <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
                            {children}
                        </Box>
                    )}
                </Toolbar>
            </AppBar>  

            <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: 'block', md: 'none' },
                    '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240, backgroundColor: "#F8FAF8" },
                }}
            >
                <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center', pt: 2 }}>
                <Typography variant="h6" sx={{ my: 2, color: "#235347", fontWeight: "bold" }}>Menu</Typography>
                <List>
                    <Box sx={{ display: 'flex', flexDirection: 'column', p: 2 }}>
                        {children}
                    </Box>
                </List>
                </Box>
            </Drawer>
        </>
    )
}

export default AppNav;