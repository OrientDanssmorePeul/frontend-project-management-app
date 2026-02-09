import React, { useState, useEffect } from "react"
import { findAllowedUser } from '../../utils/userProjectApi'
import { taskInfo, updateTask } from '../../utils/taskApi'
import { List, ListItem, ListItemButton, ListItemText, ListItemIcon, Checkbox, Paper } from "@mui/material"
import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
} from "@mui/material"
import { useNavigate, useParams } from "react-router-dom"

export default function TaskEdit() {
  const { projectName } = useParams()
  const { taskName } = useParams()
  const navigate = useNavigate()
  const [title, setTitle] = useState("");
  const [users ,setUsers] = useState()
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedUsers, setAssignedUsers] = useState([]); 
  const [tags, setTags] = useState([]);

  useEffect(()=>{
    const loadProject = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"))
        const loadUsers = await findAllowedUser( projectName , { headers: { Authorization: "Bearer " + user?.token } }) 
        const taskData = await taskInfo(taskName, {headers: { Authorization: "Bearer " + user?.token }})
        
        const dataTags = await taskData.tags.map(tag => tag.text).join(',')
        const users_assigned = await taskData.users_assigned.map(u => u._id)
        
        if(!users && taskData){
          setUsers(loadUsers)
          setTitle(taskData.title)
          setDescription(taskData.task_description)
          setDueDate(new Date(taskData.due_date).toISOString().split('T')[0]    )
          setAssignedUsers(users_assigned)
          setTags(dataTags)
        }

      } catch (error) {
        console.error("Access denied", error);
        navigate('/dashboard', { replace: true })
        return
      }
    }
    loadProject()
    
  }, [])

  const handleToggle = (id) => {
    setAssignedUsers((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if(!title && !dueDate) return 
    if(title.length < 3) return
    if(title.length > 50) return
    if(description.length > 10000) return
    const author = JSON.parse(localStorage.getItem("user"))
    const body = {
        project_id: projectName,
        created_by: author.user_id,
        title: title,
        task_description: description,
        due_date: dueDate,
        users_assigned: assignedUsers,
        tags: tags.length !== 0 ? tags.split(",").filter(tag => tag !== "").map(t => ({
          text: t.trim(),
          text_color: "#fff",
          bg_color: "#16a34a"
        }))
        :
        []
    }
    const headers = {
        headers: {
            Authorization: "Bearer " + author.token
        }
    }
    console.log(body)
    const task = await updateTask(taskName ,body, headers)

    if(task){
        navigate(-1)
    }
  }

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", mt: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Edit Task
      </Typography>

      <form onSubmit={handleUpdate}>
        <Stack spacing={2}>
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            rows={4}
          />
          <TextField
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            required
          />

          {/* --- NEW ASSIGNED USERS LIST --- */}
          <Typography variant="body2" sx={{ mb: 1, fontWeight: "bold", color: "text.secondary" }}>
            Assign Team Members:
          </Typography>
          
          <Paper variant="outlined" sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
            <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
              {
                users?.map((user) => (
                  <ListItem key={user._id} disablePadding>
                    <ListItemButton onClick={() => handleToggle(user.user_id._id)}>
                      <ListItemIcon>
                        <Checkbox
                          edge="start"
                          checked={assignedUsers.indexOf(user.user_id._id) !== -1}
                          tabIndex={-1}
                          disableRipple
                        />
                      </ListItemIcon>
                      <ListItemText primary={user.user_id.name} secondary={user.user_id.email} />
                    </ListItemButton>
                  </ListItem>
                ))
              }
            </List>
          </Paper>
          {/* ------------------------------ */}

          <TextField
            label="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Design, Frontend, API"
          />
          <Button onClick={()=>{
            navigate(`/dashboard/${projectName}`)
          }}>
            Cancel
          </Button>
          <Button type="submit" variant="contained">
            Save
          </Button>
        </Stack>
      </form>
    </Box>
  )
}