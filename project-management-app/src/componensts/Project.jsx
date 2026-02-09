import { useEffect, useState } from "react";
import AttachFileIcon from '@mui/icons-material/AttachFile'
import AppNav from "./reusable/AppNav";
import {  Box,  Typography,  Paper,  useTheme,  useMediaQuery,  Stack,  Chip,  Tabs,  Tab, IconButton, Divider, Button, FormControl, TextField, InputLabel, Select, Drawer, Fab, Avatar, AvatarGroup,MenuItem} from "@mui/material";
import FilterListIcon from '@mui/icons-material/List'
import CloseIcon from '@mui/icons-material/Close'
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { deleteProject, getProjects } from '../utils/projectApi'
import { showTask, removeTask } from "../utils/taskApi";
import { Edit, Delete } from "@mui/icons-material";
import { userPermission } from "../utils/userProjectApi";


const statuses = ["new", "on_going", "overdue", "done"]
const statusColors = {
  done: { border: "#16a34a80" },     
  new: { border: "#2563eb80" },      
  on_going: { border: "#f59e0b80" }, 
  overdue: { border: "#dc262680" }
}

const Project = () => {

  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"))
  const { projectName } = useParams()
  const existOr = JSON.parse(localStorage.getItem("projectOwner"))
  const verify = JSON.parse(localStorage.getItem("user"))
  const [tasks, setTasks] = useState([])
  const [permission, setPermission] = useState()
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const headers = { headers: { Authorization: "Bearer " + verify?.token } }
  const canEdit = permission === null || permission?.permissions?.edit
  const canAdd = permission === null || permission?.permissions?.add
  const canDelete = permission === null || permission?.permissions?.delete

  const checkToken = () => {
    if(!verify || !verify.token){
      navigate(`/dashboard`)
    }
  }
  //===================
  useEffect(() => {
    const loadData = async () => {
      try {
        checkToken()
        const body = { project_id: projectName, user_id: verify.user_id };
        const tasks = await showTask(projectName, headers);
        const loadPermission = await userPermission(body, headers)

        setTasks(tasks);
        setPermission(loadPermission);
      } catch (err) {
        console.error("Access denied or project not found", err);
        navigate('/dashboard', { replace: true })
        if(err?.response?.status === 403){
          console.error("Forbidden")
          navigate(`/dashboard`)
        }

      } finally {
        setLoading(false)
      }
    };
    loadData();
  }, [projectName])
  //===================
  const handleDelete = async () => {
    try {
      const deleted = await deleteProject(projectName, headers)
      if(deleted){
        navigate(`/dashboard`)
      }
    } catch (err) {
      console.error("Unable To Delete Project")
    }
  }
  //====================
  const handleDeletetask = async (id) => {
    try {
      const deletedTask = await removeTask(id, headers)
      if(deletedTask){
        setTasks(prev => prev.filter(t => t._id !== id))
      }      
    } catch (err) {
      console.error("Unable To Delete task")
    }
  }
  
  if(loading){
    return(
      <Box className="d-flex align-items-center justify-content-center" sx={{ height: { xs: "none", md: "100vh"}, backgroundColor: "#F8FAF8"}}>
        <Typography>Loading...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ minheight: { xs: "none", md: "100vh"}, backgroundColor: "#F8FAF8"}}>
      <AppNav>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", px: 2 ,flexDirection: { xs: 'column', md: 'row'} }}>
          <Tabs value={location.pathname} onChange={(e, value) => navigate(value)} textColor="inherit"
            orientation={isMobile ? "vertical" : "horizontal"}
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                minHeight: 48
              },
              "& .Mui-selected": {
                color: "#24a754"
              },
              "& .MuiTabs-indicator": {
                backgroundColor: "#24a754"
              }
            }}
          >
            <Tab label="Back" value="/dashboard" />
            <Tab label="Project" value={`/dashboard/${projectName}`} />
            {
              existOr.owner !== false && ( <Tab label="Configure" value={`/dashboard/${projectName}/edit`}/>)
            }
            {
              canAdd && ( <Tab label="New Task" value={`/dashboard/${projectName}/addTask`}/> )
            }
          </Tabs>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 , flexDirection: { xs: 'column', md: 'row'} }}>
            <Typography sx={{ fontWeight: 700, color: "#1A332C", whiteSpace: "nowrap" }}>{existOr.projectTitle}</Typography>
            {
              existOr.owner && (
                <Button color="error" variant="outlined" onClick={handleDelete} sx={{ textTransform: "none", borderRadius: 2 }}>
                  Delete
                </Button>
              )
            }
          </Box>
        </Box>
      </AppNav>
      <Box sx={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          flexWrap: "wrap",
          gap: 2,
          px: 2,
          paddingTop: "72px",
          overflowY: isMobile ? "visible" : "auto", 
          minHeight: "100vh", 
        }}
      >
        {
          statuses.map(status => (
            <Column key={status} status={status}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold", textTransform: "capitalize" }}>
                {status.replace("_", " ")}
              </Typography>
              <Box>
                {
                  tasks
                    .filter(task => task.status === status)
                    .map(task => (
                      <SortableItem key={task._id} projectName={projectName} task={task} handleDeleteTask={handleDeletetask} permission={permission}/>
                    ))
                }
              </Box>
            </Column>
          ))
        }
      </Box>
      <Fab color="primary" aria-label="view-list" onClick={() => setIsDrawerOpen(true)} sx={{ position: 'fixed', bottom: 32, right: 32, ...( isMobile && {left: 32} ), bgcolor: "#24a754", '&:hover': { bgcolor: "#1e8e46" } }}>
        <FilterListIcon /> 
      </Fab>

      <Drawer anchor="right" open={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} PaperProps={{ sx: { width: isMobile ? '100%' : 600, p: 3, bgcolor: "#F8FAF8" } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Task Overview</Typography>
          <IconButton onClick={() => setIsDrawerOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <TextField 
            size="small" 
            placeholder="Search tasks..." 
            sx={{ flexGrow: 1 }} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select 
              label="Status" 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="new">New</MenuItem>
              <MenuItem value="on_going">On Going</MenuItem>
              <MenuItem value="done">Done</MenuItem>
              <MenuItem value="overdue">Overdue</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Box sx={{ overflowY: 'auto', pr: 1 }}>
          {
            tasks
              .filter(t => (filterStatus === "all" || t.status === filterStatus))
              .filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((task) => (
                <Paper
                  key={task._id}
                  variant="outlined"
                  sx={{
                    p: 2,
                    mb: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: "center",
                    gap: 2,
                    borderRadius: 3,
                    transition: "0.2s",
                    "&:hover": { boxShadow: "0 4px 12px rgba(0,0,0,0.05)", borderColor: "#24a754" },
                    flexDirection: { 
                      xs: 'column',  
                      md: 'row'
                    } 
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', mb: 0.5, noWrap: true , textAlign: { xs: "center", md: "left" }}}>
                      {task.title}
                    </Typography>
                    
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        📅 {new Date(task.due_date).toLocaleDateString()}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {task.tags.map((tag, i) => (
                          <Chip 
                            key={i} 
                            label={tag.text} 
                            size="small" 
                            sx={{ bgcolor: tag.bg_color, color: tag.text_color, height: 18, fontSize: '0.65rem', fontWeight: 600 }} 
                          />
                        ))}
                      </Box>
                    </Stack>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: { xs:'row', md: 'column'}, alignItems: 'flex-end', gap: 1, minWidth: 100 }}>
                    <Chip
                      label={task.status.replace("_", " ")}
                      size="small"
                      variant="tonal"
                      sx={{ textTransform: "capitalize", fontWeight: 600, fontSize: '0.7rem' }}
                      color={task.status === 'done' ? 'success' : task.status === 'overdue' ? 'error' : 'default'}
                    />
                    <AvatarGroup max={3}>
                      {
                        task.users_assigned?.map((u) => (
                          <Avatar key={u._id} sx={{ width: 22, height: 22, fontSize: '0.6rem' }} />
                        ))
                      }
                    </AvatarGroup>
                  </Box>
                  <Box sx={{ 
                      display: "flex", 
                      alignItems: "center", 
                      pl: 2, 
                      borderLeft: "1px solid #f1f5f9",
                      gap: 0.5 
                    }}
                  >
                    <IconButton size="small" onClick={() => navigate(`/dashboard/${projectName}/${task._id}/submit`)}>
                      <AttachFileIcon fontSize="inherit" sx={{ color: "#64748b" }} />
                    </IconButton>
                    
                    {canEdit && (
                      <IconButton size="small" onClick={() => navigate(`/dashboard/${projectName}/${task._id}/editTask`)}>
                        <Edit fontSize="inherit" sx={{ color: "#3b82f6" }} />
                      </IconButton>
                    )}
                    
                    {canDelete && (
                      <IconButton size="small" onClick={() => handleDeletetask(task._id)}>
                        <Delete fontSize="inherit" sx={{ color: "#ef4444" }} />
                      </IconButton>
                    )}
                  </Box>
                </Paper>
              ))
            }
        </Box>
      </Drawer>
    </Box>
  );
};

const Column = ({ status, children, minHeight }) => {
  const colors = statusColors[status] || { border: "#065f46" };

  return (
    <Box sx={{
        flex: "1 1 280px",
        minHeight: minHeight,
        borderRadius: 3,
        p: 2,
        background: colors.border,
        border: `2px solid ${colors.border}`,
        boxShadow: 3,
        display: "flex",
        flexDirection: "column",
        transition: "all 0.5s ease-in-out",
      }}
    >
      {children}
    </Box>
  );
};

const SortableItem = ({ projectName, task, handleDeleteTask, permission }) => {
  const navigate = useNavigate()  
  const bgColor = 
    task.status === "done" ? "#16a34a80" :
    task.status === "new" ? "#2563eb80" :
    task.status === "on_going" ? "#facc1580" :
    task.status === "overdue" ? "#dc262680" :
    "#22c55e22";

  return (
    <Paper sx={{
        p: 2,
        minWidth: "25%",
        borderRadius: 3,
        boxShadow: 4,
        overflowWrap: "anywhere",
        backgroundColor: bgColor,
        "&:hover": { boxShadow: 6, transform: "scale(1.02)" },
        display: "flex",
        flexDirection: "column",
        gap: 1,
      }}
    >
      <Typography variant="subtitle1" sx={{ fontWeight: "bold", color: "#065f46" }}>
        {task.title}
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        {task.task_description}
      </Typography>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        Due: {new Date(task.due_date).toLocaleDateString()}
      </Typography>

      <Stack direction="row" spacing={1} flexWrap="wrap">
        {
          task.tags.length === 0
          ?
          null
          :
          task.tags.map((tag, i) => (
            <Chip key={i} label={tag.text} size="small" sx={{ color: tag.text_color, backgroundColor: tag.bg_color }} />
          ))
        }
      </Stack>

      <Typography variant="caption" sx={{ fontWeight: "bold", mt: 1 }}>User Required To Submit:</Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap">
        {
          task.users_assigned?.length === 0
          ?
            <Chip label={`No User`} size="small" sx={{ backgroundColor: "#d1fae5", color: "#065f46" }} />
          :
          task.users_assigned?.map((user, i) => (
            <Chip key={i} label={user.name} size="small" sx={{ backgroundColor: "#d1fae5", color: "#065f46" }} />
          ))
        }
      </Stack>
      <Divider sx={{ my: 1, borderColor: "rgba(0,0,0,0)" }} />
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
        <IconButton size="small" sx={{ color: "#475569" }} onClick={()=>navigate(`/dashboard/${projectName}/${task._id}/submit`)}>
          <AttachFileIcon fontSize="small" />
        </IconButton>
        
        {
          (permission?.permissions?.edit || permission === null) &&
            (<IconButton size="small" sx={{ color: "#2563eb" }} onClick={()=>navigate(`/dashboard/${projectName}/${task._id}/editTask`)}>
              <Edit fontSize="small" />
            </IconButton>)
        }
        
        {
          (permission?.permissions?.delete || permission === null) &&
            (<IconButton size="small" sx={{ color: "#dc2626" }} onClick={()=>handleDeleteTask(task._id)}>
              <Delete fontSize="small" />
            </IconButton>)          
        }
      </Box>
    </Paper>
  );
};

export default Project;