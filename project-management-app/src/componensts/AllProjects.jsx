import { Box, Typography, Paper, Stack, ListItemButton, Chip, Button, Tabs,  Tab, useTheme, useMediaQuery, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import AppNav from "./reusable/AppNav";
import { getProjects } from '../utils/projectApi';
import CreateProjectModal from './modals/projectCreateModal';

const statusColors = {
  not_started: "default",
  in_progress: "primary",
  completed: "success",
  cancelled: "error",
};

export default function ProjectsList() {
  const navigate = useNavigate();
  const location = useLocation()
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
  const [filterStatus, setFlterStatus] = useState("allStatus")
  const [filterBy, setFilterBy] = useState("allProjects")
  const [modalOpen, setModalOpen] = useState(false)
  const verify = JSON.parse(localStorage.getItem("user")) || null
  const [projects, setProjects] = useState([])

  useEffect(()=>{
    const loadProjects = async () => {

      if (!verify || !verify.token) {
        navigate("/login")
        return
      }
      try {
        const user = verify
        const headers = {
          headers: {
              Authorization: "Bearer " + user.token
          }
        }
        const params = {
          status: filterStatus,
          filterBy: filterBy
        }
        const projects = await getProjects(user.user_id, headers, params)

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
  }, [ filterBy, filterStatus])

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", mt: 3, px: 2 , paddingTop: "64px"}}>
      <AppNav>
        <Box
          sx={{
            width: "100%",
            px: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <Tabs
            orientation={isMobile ? "vertical" : "horizontal"}
            value={location.pathname}
            onChange={(e, value) => navigate(value)}
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                minHeight: 48,
                color:  "#666"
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
        </Box>
      </AppNav>
      <Box sx={{ display: 'flex', gap: 2 , justifyContent: "center", my: 3, px: 2}}>
        <FormControl size="small" sx={{ minWidth: 125 }}>
          <InputLabel sx={{ fontSize: '0.875rem' }} id="filter-label">Filter By</InputLabel>
          <Select
            sx={{ fontSize: '0.875rem' }}
            value={filterBy}
            labelId="filter-label"
            id="filter-select"
            label="Filter By"
            onChange={(e)=>setFilterBy(e.target.value)}
          >
            <MenuItem value="allProjects">All Projects</MenuItem>
            <MenuItem value="yourProjects">Your Projects</MenuItem>
            <MenuItem value="joinedProjects">Joined Projects</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 125 }}>
          <InputLabel sx={{ fontSize: '0.875rem' }} id="filter-label">Filter Status</InputLabel>
          <Select
            sx={{ fontSize: '0.875rem' }}
            value={filterStatus}
            labelId="filter-label"
            id="filter-select"
            label="Filter By"
            onChange={(e)=>setFlterStatus(e.target.value)}
          >
            <MenuItem value="allStatus">All Status</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="cancelled">Cancelled</MenuItem>
            <MenuItem value="not_started">Not Started</MenuItem>
            <MenuItem value="in_progress">In Progress</MenuItem>
          </Select>
        </FormControl>
      </Box>
      <Box sx={{ p: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6" fontWeight="bold" color="#235347">All Projects</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setModalOpen(true)} sx={{ borderRadius: 2 }}>
            Add
          </Button>
        </Stack>

        <Stack spacing={1.5}>
          {projects.map((p) => (
            <Paper
              key={p._id}
              component={ListItemButton}
              onClick={() => {
                localStorage.setItem("projectOwner", JSON.stringify({ owner: p.user_id || false, projectTitle: p.title }));
                navigate(`/dashboard/${p._id}`);
              }}
              sx={{
                p: 2, borderRadius: 2, border: "1px solid #eee",
                flexDirection: "column", alignItems: "flex-start",
                transition: "0.2s", "&:hover": { boxShadow: 2, borderColor: "transparent" }
              }}
            >
              <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center" mb={0.5}>
                <Typography variant="subtitle1" fontWeight="700">{p.title}</Typography>
                <Box>
                  <Chip label={p.status.replace("_", " ")}  color={statusColors[p.status]} size="small" sx={{ fontWeight: "bold", textTransform: "capitalize", height: 20 , mx: 1}}/>
                  <Chip label={p.user_id ? "HEAD" : "JOINED"} size="small" variant="outlined" sx={{ fontWeight: 700, color: "#24a754" }} />                  
                </Box>
              </Stack>
              
              <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.8 }}>
                {p.description}
              </Typography>
            </Paper>
          ))}
        </Stack>
      </Box>
      <CreateProjectModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={(project) => setProjects((prev) => [...prev, project])}/>
    </Box>
  );
}