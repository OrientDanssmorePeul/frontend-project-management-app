import CreateProjectModal from './modals/projectCreateModal';
import AppNav from './reusable/AppNav';
import ProjectCard from './reusable/ProjectCard'
import { Box, Typography, Button, Grid, Tabs, Tab, useMediaQuery, useTheme, IconButton} from '@mui/material'
import LogoutIcon from "@mui/icons-material/Logout";
import { useState } from 'react';
import { useEffect } from 'react';
import { getProjects } from '../utils/projectApi';
import { useNavigate, useLocation } from 'react-router-dom';

const Dashboard = () => {

  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const verify = JSON.parse(localStorage.getItem("user")) || null
  const [modalOpen, setModalOpen] = useState(false)
  const [projects, setProjects] = useState([])
  const headers = { headers:{ Authorization: "Bearer " + verify?.token} }
  const params = { status: "allStatus", filterBy: "allProjects" };

  useEffect(()=>{
    const loadProjects = async () => {
      try {

        if (!verify || !verify?.token) {
          navigate("/login")
          return
        }

        const projects = await getProjects(verify.user_id, headers, params)

        setProjects(projects)        
      } catch (error) {

        if (error.response?.status === 403) {
          localStorage.removeItem("user")
          navigate("/login")
        } else {
          console.error(error)
        }
        
      }
    }
    loadProjects()
  }, [])

  const handleLogOut = () => {

    localStorage.removeItem("user")
    localStorage.removeItem("projectOwner")
    navigate(`/login`)

  }

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#F8FAF8" }}>
      <AppNav>
        <Box sx={{
              width: "100%",
              px: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexDirection: { 
                xs: 'column',  
                md: 'row'
              } 
            }}
        >
          <Tabs value={location.pathname} onChange={(e, value) => navigate(value)} orientation={isMobile ? "vertical" : "horizontal"}
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                minHeight: 48,
                color: "#666"
              },
              "& .MuiTabs-indicator": {
                backgroundColor: "#24a754"
              }
            }}
          >
            <Tab label="Dashboard" value="/dashboard" />
            <Tab label="Projects" value="/yourProjects" />
            <Tab label="My Submissions" value="/submissions" />
          </Tabs>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <IconButton onClick={handleLogOut}
              sx={{
                color: "#24a754",
                borderRadius: 2,
                px: 1.5,
                "&:hover": {
                  backgroundColor: "rgba(36, 167, 84, 0.1)"
                }
              }}
            >
              <LogoutIcon sx={{ fontSize: 20, mr: 0.5 }} />
              <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                Log Out
              </Typography>
            </IconButton>
          </Box>
        </Box>
      </AppNav>


      <Box id="dashBoard-body"
        sx={{
          paddingTop: "120px",
          paddingBottom: "64px",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 4,
          px: { xs: 0, md: 6 },
          alignItems: { xs: "center", md: "flex-start" }
        }}
      >
        <CreateProjectModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={(project) => setProjects((prev) => [...prev, project])}
        />
        <Box id="project" sx={{ 
          flex: 2, 
          backgroundColor: "white", 
          borderRadius: 4, 
          py: { xs: 4, sm: 4 },
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
          border: "1px solid #E0E0E0"
        }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1A332C", pb: 3 , paddingLeft: { xs: 2 }, textAlign: "center"}}>Newest Projects</Typography>
          <Grid container spacing={3} className="d-flex justify-content-center">
            {
              projects.length !== 0 ? (
                projects.map(project => (
                  <Grid key={project._id}> 
                    <ProjectCard project={project} />
                  </Grid>
                ))
              ) : (
                <>
                  <Typography sx={{ color: "#666", py: 4, textAlign: "center", width: "100%" }}>
                    No projects found. Start by creating one!
                  </Typography>
                  <Button 
                    variant="contained"
                    sx={{ 
                      backgroundColor: "#24a754", 
                      '&:hover': { backgroundColor: "#1e8e46" },
                      borderRadius: 2,
                      textTransform: "none",
                      fontWeight: "bold",
                      marginRight: { xs: 2}
                    }} 
                    onClick={() => setModalOpen(true)}
                  >
                    + Create Project
                  </Button>                
                </>
              )
            }
          </Grid>
        </Box>
      </Box>
    </Box>
  );
}

export default Dashboard