import { useState, useEffect, useRef } from "react";
import { findAllowedUser, userPermission } from "../../utils/userProjectApi";
import { createTask } from "../../utils/taskApi";
import { List, ListItem, ListItemButton, ListItemText, ListItemIcon, Checkbox, Paper, useTheme, useMediaQuery } from "@mui/material";
import { Box, Typography, TextField, Button, Stack, Tab, Tabs } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import AppNav from "../reusable/AppNav";

export default function TaskCreate() {
    const existOr = JSON.parse(localStorage.getItem("projectOwner"));
    const verify = JSON.parse(localStorage.getItem("user"));
    const { projectName } = useParams();
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const titleRef = useRef(null);
    const descriptionRef = useRef(null);
    const dueDateRef = useRef(null);
    const tagsRef = useRef(null);
    const [users, setUsers] = useState([]);
    const [assignedUsers, setAssignedUsers] = useState([]);
    const [permission, setPermission] = useState();
    const [loading, setLoading] = useState(true);
    const headers = { headers: { Authorization: "Bearer " + verify?.token } };
    const canAdd = permission === null || permission?.permissions?.add;

    useEffect(() => {
        const loadProject = async () => {
            try {
                const body = { project_id: projectName, user_id: verify.user_id };
                const loadUsers = await findAllowedUser(projectName, headers);
                const loadPermission = await userPermission(body, headers);

                setUsers(loadUsers);
                setPermission(loadPermission);
            } catch (error) {
                console.error("Access denied", error);
                navigate("/dashboard", { replace: true });
                return;
            } finally {
                setLoading(false);
            }
        };
        loadProject();
    }, []);

    const handleToggle = (id) => {
        setAssignedUsers((prev) => {
            if (prev.includes(id)) {
                return prev.filter((item) => item !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    const handleCreate = async (e) => {
        try {
            e.preventDefault();
            if (!titleRef.current.value && !dueDateRef.current.value) return;
            if (titleRef.current.value.length < 3) return;
            if (titleRef.current.value.length > 50) return;
            if (descriptionRef.current.value.length > 10000) return;
            const author = JSON.parse(localStorage.getItem("user"));
            const body = {
                project_id: projectName,
                created_by: author.user_id,
                title: titleRef.current.value,
                task_description: descriptionRef.current.value,
                due_date: dueDateRef.current.value,
                users_assigned: assignedUsers,
                tags:
                    tagsRef.current?.value?.length > 0
                        ? tagsRef.current.value
                              .split(",")
                              .filter((tag) => tag.trim() !== "")
                              .map((t) => ({
                                  text: t.trim(),
                                  text_color: "#fff",
                                  bg_color: "#16a34a",
                              }))
                        : [],
            };

            const task = await createTask(body, headers);
            if (task) {
                navigate(`/dashboard/${projectName}`);
            }
        } catch (error) {
            console.log(error);
        }
    };

    if (loading) {
        return (
            <Box className="d-flex align-items-center justify-content-center" sx={{ height: { xs: "none", md: "100vh" }, backgroundColor: "#F8FAF8" }}>
                <Typography>Loading...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 600, mx: "auto", mt: 4 , px: 2 }}>
            <AppNav>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", px: 2, flexDirection: { xs: "column", md: "row" } }}>
                    <Tabs
                        value={location.pathname}
                        onChange={(e, value) => navigate(value)}
                        textColor="inherit"
                        orientation={isMobile ? "vertical" : "horizontal"}
                        sx={{
                            "& .MuiTab-root": {
                                textTransform: "none",
                                fontWeight: 600,
                                minHeight: 48,
                            },
                            "& .Mui-selected": {
                                color: "#24a754",
                            },
                            "& .MuiTabs-indicator": {
                                backgroundColor: "#24a754",
                            },
                        }}
                    >
                        <Tab label="Back" value="/dashboard" />
                        <Tab label="Project" value={`/dashboard/${projectName}`} />
                        {existOr.owner !== false && <Tab label="Configure" value={`/dashboard/${projectName}/edit`} />}
                        {canAdd && <Tab label="New Task" value={`/dashboard/${projectName}/addTask`} />}
                    </Tabs>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography sx={{ fontWeight: 700, color: "#1A332C", whiteSpace: "nowrap" }}>{existOr.projectTitle}</Typography>
                    </Box>
                </Box>
            </AppNav>
            <Typography variant="h5" sx={{ mb: 2, paddingTop: "68px" }}>
                Create Task
            </Typography>

            <form onSubmit={handleCreate}>
                <Stack spacing={2}>
                    <TextField label="Title" inputRef={titleRef} required />
                    <TextField label="Description" inputRef={descriptionRef} />
                    <TextField label="Due Date" type="date" inputRef={dueDateRef} InputLabelProps={{ shrink: true }} required />

                    <Typography variant="body2" sx={{ mb: 1, fontWeight: "bold", color: "text.secondary" }}>
                        Assign Team Members:
                    </Typography>

                    <Paper variant="outlined" sx={{ maxHeight: 200, overflow: "auto", mb: 2 }}>
                        <List sx={{ width: "100%", bgcolor: "background.paper" }}>
                            {users?.map((user) => (
                                <ListItem key={user._id} disablePadding>
                                    <ListItemButton onClick={() => handleToggle(user.user_id._id)}>
                                        <ListItemIcon>
                                            <Checkbox edge="start" checked={assignedUsers.indexOf(user.user_id._id) !== -1} tabIndex={-1} disableRipple />
                                        </ListItemIcon>
                                        <ListItemText primary={user.user_id.name} secondary={user.user_id.email} />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                    {/* ------------------------------ */}

                    <TextField label="Tags (comma separated)" inputRef={tagsRef} placeholder="Design, Frontend, API" />
                    <Button type="submit" variant="contained">
                        Create Task
                    </Button>
                </Stack>
            </form>
        </Box>
    );
}
