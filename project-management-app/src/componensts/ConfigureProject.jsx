import { useState, useEffect, useRef } from "react";
import { Box, Typography, Card, CardContent, Stack, Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Select, InputLabel, FormControl, Switch, FormControlLabel, Divider, Tab, Tabs, Paper, Avatar, useTheme, useMediaQuery } from "@mui/material";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { editProject, loadCurrent } from "../utils/projectApi";
import { findUser } from "../utils/userApi";
import { findAllowedUser, createAllowedUser, updateUserPermission, deleteUser, userPermission } from "../utils/userProjectApi";
import AppNav from "./reusable/AppNav";

const ROLE_DEFAULTS = {
    editor: { edit: true, add: true, delete: false },
    manager: { edit: true, add: true, delete: true },
    member: { edit: false, add: false, delete: false },
};

const STATUS_MAP = {
  completed: { color: "success", label: "completed" },
  in_progress: { color: "warning", label: "in_progress" },
  cancelled: { color: "error", label: "cancelled" },
  not_started: { color: "default", label: "not_started" },
};

export default function ProjectConfigurationPage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const location = useLocation();
    const navigate = useNavigate();
    const { projectName } = useParams();
    const existOr = JSON.parse(localStorage.getItem("projectOwner"));
    const verify = JSON.parse(localStorage.getItem("user"));
    const [project, setProject] = useState();
    const status = STATUS_MAP[project?.status] || STATUS_MAP.not_started;
    const [isEditing, setIsEditing] = useState(false);
    const titleRef = useRef();
    const descriptionRef = useRef();
    const statusRef = useRef();
    const [users, setUsers] = useState();
    const [allUsers, setAllUsers] = useState();
    const [openModal, setOpenModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [roleTitle, setRoleTitle] = useState();
    const [loading, setLoading] = useState(true);
    const headers = { headers: { Authorization: "Bearer " + verify?.token } };

    useEffect(() => {
        const loadProject = async () => {
            try {
                const dataBody = { _id: projectName, user_id: verify.user_id };
                const loadUsers = await findAllowedUser(projectName, headers);
                const loadData = await loadCurrent(dataBody, headers);

                if (loadData === null) {
                    navigate(`/dashboard`);
                } else {
                    setProject(loadData);
                }
                setUsers(loadUsers);
            } catch (err) {
                console.error("Unauthorized Access", err);
                navigate("/dashboard", { replace: true });
            } finally {
                setLoading(false);
            }
        };
        loadProject();
    }, []);

    useEffect(() => {
        const loadAllUser = async () => {
            try {
                const allUsers = await findUser(verify.user_id);
                setAllUsers(allUsers);
            } catch (error) {
                console.log(error);
            }
        };
        loadAllUser();
    }, []);

    const handleSave = async () => {
        try {
            const updatedProject = {
                user_id: existOr.owner,
                title: titleRef.current.value,
                description: descriptionRef.current.value,
                status: statusRef.current.value,
            };
            const edited = await editProject(updatedProject, headers, projectName)

            if(edited){
                setProject(prev => ({...prev, ...updatedProject }))
                setIsEditing(false)
            }
            
        } catch (error) {
            console.log(error)
        }
    }

    const handleOpenModal = (user) => {
        setSelectedUser(user);
        if (user.role_title) {
            setRoleTitle(user.role_title);
        } else {
            setRoleTitle("");
        }
        setOpenModal(true);
    };
    const handleCloseModal = () => {
        setSelectedUser(null);
        setOpenModal(false);
    };

    const handlePermissionChange = (key, value) => {
        const newPermissions = { ...selectedUser.permissions, [key]: value };

        const matchedRole = Object.keys(ROLE_DEFAULTS).find((roleName) => {
            const defaults = ROLE_DEFAULTS[roleName];
            return Object.keys(newPermissions).every((p) => newPermissions[p] === defaults[p]);
        });

        if (matchedRole) {
            setRoleTitle("");
        } else if (!roleTitle) {
            setRoleTitle("Custom");
        }

        setSelectedUser({
            ...selectedUser,
            permissions: newPermissions,
            project_role: matchedRole || selectedUser.project_role,
        });
    };


    const handleChangeRole = (role) => {
        setSelectedUser((prev) => ({ ...prev, project_role: role, permissions: ROLE_DEFAULTS[role] }));
        setRoleTitle("");
    };

    const savePermissions = async () => {
        try {
            const payload = {
                ...selectedUser,
                ...(roleTitle && { role_title: roleTitle }),
                user_id: selectedUser.user_id._id,
            };
            delete payload._id;
            delete payload.__v;
            delete payload.createdAt;

            const update = await updateUserPermission(payload, headers, payload.user_id);

            if (update) {
                setUsers((prev) => prev.map((prevUser) => (prevUser._id === selectedUser._id ? selectedUser : prevUser)));
            }
            handleCloseModal();
        } catch (error) {
            console.log(error);
        }
    };

    const removeUser = async (_id) => {
        const remove = await deleteUser(_id, headers);
        if (remove) {
            setUsers((prev) => prev.filter((u) => u._id !== _id));
        }
    };

    const addUser = async (id) => {
        const isMatch = users.find((user) => user.user_id._id === id);
        if (isMatch) return;
        const body = {
            project_id: projectName,
            user_id: id,
            project_role: "member",
            permissions: {
                edit: false,
                add: false,
                delete: false,
            },
        };
        const create = await createAllowedUser(body, headers);
        if (create) {
            const reloadUsers = await findAllowedUser(projectName, headers);
            setUsers(reloadUsers);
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
        <Box sx={{ p: 2, maxWidth: 800, mx: "auto" }}>
            <AppNav>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", px: 2 }}>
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
                        <Tab label="Configure" value={`/dashboard/${projectName}/edit`} />
                        <Tab label="New Task" value={`/dashboard/${projectName}/addTask`} />
                    </Tabs>
                </Box>
            </AppNav>

            <Card sx={{ mb: 4, marginTop: "64px" }}>
                <CardContent>
                    <Stack spacing={2}>
                        {isEditing ? (
                            <>
                            <TextField label="Title" inputRef={titleRef} defaultValue={project.title} fullWidth />
                            <TextField label="Description" inputRef={descriptionRef} defaultValue={project.description} fullWidth multiline rows={2} />
                            <TextField sx={{ textTransform: "capitalize" }} label="Status" select inputRef={statusRef} defaultValue={project.status} fullWidth>
                                {Object.entries(STATUS_MAP).map(([val, { label }]) => (
                                <MenuItem key={val} value={val} sx={{ textTransform: "capitalize" }}>{label.replace("_", " ")}</MenuItem>
                                ))}
                            </TextField>
                            <Stack direction="row" spacing={1}>
                                <Button variant="contained" onClick={handleSave}>Save</Button>
                                <Button onClick={() => setIsEditing(false)}>Cancel</Button>
                            </Stack>
                            </>
                        ) : (
                            <>
                            <Typography variant="h5" fontWeight="bold">{project?.title}</Typography>
                            <Typography color="text.secondary">{project?.description}</Typography>
                            <Box>
                                <Chip sx={{textTransform: "capitalize"}} label={status.label.replace("_", " ")} color={status.color} size="small" />
                            </Box>
                            <Button variant="outlined" onClick={() => setIsEditing(true)} sx={{ alignSelf: 'start' }}>
                                Edit Project
                            </Button>
                            </>
                        )}
                    </Stack>
                </CardContent>
            </Card>

            <Card sx={{ mb: 4, bgcolor: "#e3f2fd" }}>
                <CardContent>
                    <Typography variant="h6">Project Head</Typography>
                    <Typography variant="body1">{project?.user_id.name}</Typography>
                    <Typography variant="body2">{project?.user_id.email}</Typography>
                    <Chip label="HEAD" color="primary" sx={{ mt: 1 }} />
                </CardContent>
            </Card>

            <Card sx={{ mb: 4, marginTop: existOr.owner ? "0px" : "64px" }}>
                <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                        Users
                    </Typography>

                    <Stack spacing={2}>
                        {
                            users?.map((user) => (
                                <Card key={user._id} sx={{ p: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <Box>
                                        <Typography variant="body1">
                                            {user.user_id.name} ({user.user_id.email})
                                        </Typography>
                                        <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
                                            Role: {user.role_title || user.project_role.replace("_", " ")}
                                        </Typography>
                                    </Box>
                                    <Stack direction="row" spacing={1}>
                                        <Button size="small" variant="outlined" onClick={() => handleOpenModal(user)}>
                                            Permissions
                                        </Button>
                                        <Button size="small" variant="outlined" color="error" onClick={() => removeUser(user._id)}>
                                            Remove
                                        </Button>
                                    </Stack>
                                </Card>
                            ))
                        }
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ mt: 2 }}></Stack>
                    <Typography className="my-3 px-2"> Available User:</Typography>
                    <Divider sx={{ height: "2px", background: "#eee", mb: 2 }} />

                    <Box sx={{ width: "100%", px: 2 }}>
                        <Stack spacing={2}>
                            {allUsers
                                .filter((u) => !users.some((p) => p.user_id._id === u._id))
                                .map((u) => (
                                    <Paper
                                        key={u._id}
                                        variant="outlined"
                                        sx={{
                                            p: 2,
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            borderRadius: "12px",
                                        }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                            <Avatar sx={{ bgcolor: "primary.light" }}>{u?.name?.charAt(0)}</Avatar>
                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                                    {u?.name}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {u?.email}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Button variant="contained" onClick={() => addUser(u._id)} sx={{ borderRadius: "8px" }}>
                                            Add
                                        </Button>
                                    </Paper>
                                ))}
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            <Dialog disableRestoreFocus open={openModal} onClose={handleCloseModal}>
                <DialogTitle>Edit Permissions</DialogTitle>
                {selectedUser && (
                    <DialogContent>
                        <Typography variant="subtitle1" sx={{ mb: 2 }}>
                            {selectedUser.user_id.name} ({selectedUser.user_id.email})
                        </Typography>

                        <FormControlLabel control={<Switch checked={selectedUser.permissions.edit} onChange={(e) => handlePermissionChange("edit", e.target.checked)} />} label="Edit Task" />
                        <FormControlLabel control={<Switch checked={selectedUser.permissions.add} onChange={(e) => handlePermissionChange("add", e.target.checked)} />} label="Add Tasks" />
                        <FormControlLabel control={<Switch checked={selectedUser.permissions.delete} onChange={(e) => handlePermissionChange("delete", e.target.checked)} />} label="Delete Tasks" />
                        <FormControl fullWidth sx={{ mt: 2 }}>
                            <InputLabel>Role</InputLabel>
                            <Select value={selectedUser.project_role} onChange={(e) => handleChangeRole(e.target.value)}>
                                <MenuItem value="editor">Editor</MenuItem>
                                <MenuItem value="manager">Manager</MenuItem>
                                <MenuItem value="member">Member</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl>
                            <TextField
                                fullWidth
                                label="Custom Role Title"
                                variant="outlined"
                                size="small"
                                sx={{ mt: 3, mb: 1 }}
                                value={roleTitle}
                                onChange={(e) => setRoleTitle(e.target.value)}
                                placeholder="e.g. Project Lead, Super Editor..."
                                helperText="Give this custom permission set a unique name."
                            />
                        </FormControl>
                    </DialogContent>
                )}
                <DialogActions>
                    <Button onClick={handleCloseModal}>Cancel</Button>
                    <Button onClick={savePermissions} variant="contained">
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
