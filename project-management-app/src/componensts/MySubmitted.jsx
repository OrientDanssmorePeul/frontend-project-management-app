import React, { useState, useEffect } from "react";
import { Box, Typography, Grid, Card, CardContent, Button, Chip, Stack, Modal, Tabs, Tab, TextField, FormControl, InputLabel, Select, MenuItem, useMediaQuery, useTheme,} from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile"
import { deleteSubmit, showSubmit } from "../utils/submitApi";
import  AppNav  from "./reusable/AppNav"
import { useLocation, useNavigate } from "react-router-dom";
import { fileContent, retrive } from "../utils/fileApi";

export default function MySubmissions() {
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const verify = JSON.parse(localStorage.getItem("user"))
  const [submits, setSubmits] = useState([])
  const [files, setFiles] = useState([])
  const [preview, setPreview] = useState()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [loading, setLoading] = useState(true)
  const headers = { headers: { Authorization: "Bearer " + verify?.token } };

  useEffect(()=>{
    const loadSub = async () => {
      const params = { status: status, search: search }
      try {
        const submission = await showSubmit(verify.user_id, headers, params)
        const submissionIds = submission.map(s => s._id)
        const body = { userSubmitIDs: submissionIds }
        const file = await retrive(body)

        if (submission){ setSubmits(submission) } 
        if (file){ setFiles(file) }    

      } catch (error) {
        console.log(error)
      } finally {
        setLoading(false)
      }
    }
    loadSub()
  },[search, status])

  const handleFilePreview = async (id) => {
    try {
      const document = await fileContent(id)
      if(document){
        setPreview(document)
      }
    } catch (error) {
      console.log(error)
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
    <Box sx={{ maxWidth: 900, mx: "auto", mt: 4 }}>
      <AppNav>
        <Box sx={{
              width: "100%",
              px: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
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
        </Box>
      </AppNav>
      <Box sx={{px: 2}}>
        <Typography variant="h5" sx={{ paddingTop: "120px" , my: 2}}> My Submissions </Typography>
        <Box sx={{ display: 'flex', gap: 2, mb: 4, alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search by task title..."
            sx={{ flexGrow: 1 }}
            value={search}
            onChange={(e)=>setSearch(e.target.value)}
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Filter Status</InputLabel>
            <Select
              label="Filter Status"
              value={status}
              onChange={(e)=>setStatus(e.target.value)}
            >
              <MenuItem value="all">All Submissions</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
            </Select>
          </FormControl>
        </Box>        
      </Box>

      <Grid sx={{display: "flex", justifyContent: "center" }} container spacing={2}>
        {
          submits.map((sub) => {
            const attachedFile = files.find(f => f.submission_id === sub._id)
            return (
              <Grid key={sub._id}>
                <Card 
                  variant="outlined" 
                  sx={{ 
                    width: 320,
                    borderRadius: 3, 
                    transition: '0.3s',
                    '&:hover': { boxShadow: 3, borderColor: 'primary.main' } 
                  }}
                >
                  <CardContent sx={{ pb: '16px !important' }}>
                    <Stack direction="row" justifyContent="space-between" mb={1}>
                      <Box>
                        <Typography variant="caption" color="text.disabled" fontWeight={700}>TASK</Typography>
                        <Typography variant="subtitle2" fontWeight={800} noWrap sx={{ width: 200 }}>
                          {sub?.task_title}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5 }}>v{sub.version}</Typography>
                    </Stack>

                    <Chip label={sub.status} size="small" sx={{ height: 20, fontSize: 10, mb: 2, fontWeight: 700 , textTransform: "capitalize"}} />

                    <Box mb={2}>
                      <Typography variant="caption" color="text.disabled" fontWeight={700} display="block">NOTES</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ height: 40, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {sub.notes || "N/A"}
                      </Typography>
                    </Box>

                    {/* Footer */}
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                      <Box>
                        <Typography variant="caption" color="text.disabled" fontWeight={700} display="block">DATE</Typography>
                        <Typography variant="caption" fontWeight={600}>
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                      
                      {attachedFile && (
                        <Button 
                          size="small" 
                          variant="contained" 
                          startIcon={<AttachFileIcon />} 
                          onClick={() => handleFilePreview(attachedFile._id)}
                          sx={{ textTransform: 'none', borderRadius: 1.5 }}
                        >
                          File
                        </Button>
                      )}
                      {
                        sub.status === "archived" &&
                        <Button
                          size="small" 
                          variant="contained"
                          sx={{ textTransform: 'none', borderRadius: 1.5 }}
                          onClick={ async ()=>{
                            const user = JSON.parse(localStorage.getItem("user"))
                            const deletedSubmit = await deleteSubmit(sub._id, { headers: { Authorization: "Bearer " + user.token }})

                            if(deletedSubmit) setSubmits(prev => prev.filter(p => p._id !== sub._id))
                          }} 
                        >
                          Delete
                        </Button>                        
                      }
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            );
          })
        }   
      </Grid>
      <Modal open={Boolean(preview)} onClose={() => setPreview()}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          bgcolor: 'white',
          p: 2,
          borderRadius: 2,
          boxShadow: 24,
          width: 'auto',
          maxWidth: '90vw',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={() => setPreview()} size="small">Close</Button>
          </Box>

          <img 
            src={`data:${preview?.contentType};base64,${preview?.base64}`} 
            alt="preview"
            style={{ 
              maxWidth: '100%', 
              maxHeight: '60vh',
              objectFit: 'contain',
              display: 'block',
              margin: '0 auto'
            }} 
          />

          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Button 
              component="a" 
              href={`data:${preview?.contentType};base64,${preview?.base64}`} 
              download={`download.${preview?.contentType?.split('/')[1] || 'file'}`} 
              fullWidth 
              variant="contained"
            >
              Download File
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}