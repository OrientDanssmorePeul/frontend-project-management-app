import { useNavigate } from "react-router-dom";
import { Card, CardContent, Typography, Chip, Box, Divider, Stack } from "@mui/material";

const statusColors = {
  not_started: "default",
  in_progress: "info",
  completed: "success",
  cancelled: "error"
}

const ProjectCard = ({ project }) => {
  const navigate = useNavigate()
  const setProjectInfo = (userId, title, projectId) => {
    if (userId) {
      localStorage.setItem("projectOwner", JSON.stringify({ owner: userId, projectTitle: title }));
    } else {
      localStorage.setItem("projectOwner", JSON.stringify({ owner: false, projectTitle: title}));
    }
    navigate(`/dashboard/${projectId}`);
  }
  return (
    <Card
      onClick={() => setProjectInfo(project.user_id, project.title, project._id)}
      sx={{
        width: 300,
        minHeight: 300,
        borderRadius: 2,
        background: "white",
        mb: 0,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        cursor: "pointer",
        transition: "transform 0.15s ease, box-shadow 0.15s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
        },
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          setProjectInfo(project.user_id, project.title, project._id)
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={1.5}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: "#235347", lineHeight: 1.2 }}>
              {project.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, opacity: 0.8 }}>
              {project.description}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Chip label={project.status.replace("_", " ")} size="small" color={statusColors[project.status]} sx={{ fontWeight: 700, borderRadius: 1 , textTransform: "capitalize"}} />
            <Chip label={project.user_id ? "HEAD" : "JOINED"} size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1, color: "#24a754" }} />
          </Stack>

          <Divider />

          <Box sx={{ display: "flex", justifyContent: "space-between", typography: "caption" }}>
            <Box>Created: <b>{new Date(project.createdAt).toLocaleDateString()}</b></Box>
            <Box sx={{ color: "#24a754" }}>Updated: <b>{new Date(project.updatedAt).toLocaleDateString()}</b></Box>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ProjectCard