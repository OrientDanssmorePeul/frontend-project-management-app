import { useState } from "react";
import { Modal, Box, Typography, Button, TextField, MenuItem } from "@mui/material";
import { createProject } from "../../utils/projectApi";

const statuses = ['not_started', 'in_progress', 'completed', 'cancelled'];

const CreateProjectModal = ({ open, onClose, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState(statuses[0]);

  const handleCreate = async () => {
    if(!title && !description) return 
    const user = JSON.parse(localStorage.getItem("user"))
    const body = {
        user_id: user.user_id,
        title: title,
        description: description,
        status: status
    }
    const headers = {
        headers: {
            Authorization: "Bearer " + user.token
        }
    }
    const project = await createProject(body, headers)

    if(project){
        onSubmit(project)
        onClose();
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "90%", sm: 400 },
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 24,
          p: 4,
        }}
      >
        <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
          Create New Project
        </Typography>

        <TextField
          fullWidth
          label="Project Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Project Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          multiline
          rows={3}
          sx={{ mb: 2 }}
        />

        <TextField
          select
          fullWidth
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          sx={{ mb: 3, textTransform: "capitalize"}}
        >
          {statuses.map((s) => (
            <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>
              {s.replace("_", " ")}
            </MenuItem>
          ))}
        </TextField>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleCreate}>
            Create
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default CreateProjectModal;