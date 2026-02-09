import React, { useEffect, useState } from "react"
import { useNavigate, useParams } from 'react-router-dom'
import { Box, Typography, Card, CardContent, Stack, Chip, TextField, Button, Paper, Modal } from "@mui/material"
import { taskInfo } from "../../utils/taskApi"
import { createSubmit, taskSubmits } from "../../utils/submitApi"
import { CloudUpload as CloudUploadIcon } from "@mui/icons-material";
import { fileContent, retrive, uploadFile } from "../../utils/fileApi"
import AttachFileIcon from "@mui/icons-material/AttachFile"


const statusColors = {
  new: "default",
  on_going: "warning",
  done: "success",
  overdue: "error",
}

const MAX_FILE_SIZE_BYTES = 68 * 1024

export default function TaskInfo() {
  const { taskName, projectName } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState()
  const [submits, setSubmits] = useState([])
  const [submitsFiles, setSubmitsFiles] = useState([])
  const [preview, setPreview] = useState()
  const [files, setFile] = useState(null);
  const [notes, setNotes] = useState("")

  useEffect(()=>{
    const loadTask = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"))
        const taskData = await taskInfo(taskName, {headers: { Authorization: "Bearer " + user?.token }})
        const submit = await taskSubmits(taskName, {headers: { Authorization: "Bearer " + user?.token }})
        const submissionIds = submit.map(s => s._id)
        const body = { userSubmitIDs: submissionIds }

        const file = await retrive(body)

        if(taskData && submit){
          setSubmitsFiles(file)
          setTask(taskData)
          setSubmits(submit)
        }        
      } catch (error) {
        console.error("Access denied", error);
        navigate('/dashboard', { replace: true })
        return
      }

    }
    loadTask()
  },[])

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;
    const fileSize = file.size;
    console.log(`Original size: ${fileSize} bytes`);

    if (fileSize > MAX_FILE_SIZE_BYTES) {
      alert(`File is too large! Max limit is 68KB. This file is ${(fileSize / 1024).toFixed(2)}KB.`);
      e.target.value = "";
      return;
    }
    try {
      const base64 = await convertToBase64(file);
      setFile(base64);
      
      console.log(`Base64 payload size: ${base64.length} bytes`);
    } catch (error) {
      console.error("Error converting file:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    const user = JSON.parse(localStorage.getItem("user"))
    const body = {
      user_id: user.user_id,
      task_id: taskName,
      notes: notes,
      task_title: task.title
    }

    const submit = await createSubmit(body, { headers: { Authorization: "Bearer " + user.token } })
    if(files){
      const fileData = {
        submission_id: submit._id,
        base64: files
      }
      const upload = await uploadFile(fileData)
    }
    if(submit){
      navigate(-1)
    }
  }

  return (
    <Box sx={{ p: 2, maxWidth: 700, mx: "auto" }}>
      {/* Task Info */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h5">{task?.title}</Typography>
            <Chip label={task?.status.replace("_", " ").toUpperCase()} color={statusColors[task?.status]} size="small"/>
            <Typography variant="body1">{task?.task_description}</Typography>
            <Typography variant="body2">
              <strong>Due Date:</strong> {new Date(task?.due_date).toLocaleDateString() }
            </Typography>
            {
              task?.complete_date && (
                <Typography variant="body2">
                  <strong>Completed:</strong> {new Date(task?.complete_date).toLocaleDateString() }
                </Typography>
              )
            }
            <Typography variant="body2">
              <strong>Assigned Users:</strong> {task?.users_assigned.map(u => u.name).join(",")}
            </Typography>
            <Stack direction="row" spacing={1}>
              {
                task?.tags.map((tag, idx) => (
                  <Chip
                    key={idx}
                    label={tag.text}
                    sx={{
                      color: tag.text_color,
                      backgroundColor: tag.bg_color,
                    }}
                    size="small"
                  />
                ))
              }
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Submit Your Work
          </Typography>

          <form onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Notes"
                multiline
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                required
              />

              <Button component="label" variant="outlined" startIcon={<CloudUploadIcon />}>
                {
                  files ? "Change File" : "Upload File"
                }
                <input type="file" hidden onChange={handleFileChange} accept=".pdf,.doc,.docx,image/*"/>
              </Button>
              
              {
                files && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Selected: {files.name}
                  </Typography>
                )
              }

              <Button onClick={() => navigate(`/dashboard/${projectName}`)}>
                Cancel
              </Button>
              <Button type="submit" variant="contained">
                Submit
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>

      <Card sx={{ my: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ my: 2 }}>
            Submission History
          </Typography>
            {
              submits.map((submit) => {
                const attachedFile = submitsFiles.find(f => f.submission_id === submit._id)

                return(
                <Paper 
                  key={submit._id} 
                  elevation={2} 
                  sx={{ p: 3, mb: 2, borderRadius: 2, borderLeft: '5px solid #1976d2' }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="h6" fontWeight="bold">
                      {submit.task_title}
                    </Typography>
                    <Chip 
                      label={submit.status} 
                      color="success"
                      size="small" 
                    />
                  </Stack>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    <strong>By:</strong> {submit.user_id.name}
                  </Typography>

                  <Box sx={{ mt: 1, p: 1.5, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                      "{submit.notes}"
                    </Typography>
                  </Box>

                  {attachedFile && (
                    <Button 
                      size="small" 
                      variant="contained" 
                      startIcon={<AttachFileIcon />} 
                      onClick={async (s) => {
                        try {
                          const document = await fileContent(attachedFile._id)
                          if(document){
                            setPreview(document)
                          }
                        } catch (error) {
                          console.log(error)
                        }
                      }}
                      sx={{ textTransform: 'none', borderRadius: 1.5 }}
                    >
                      File
                    </Button>
                  )}
                </Paper>
                )
              })
            }
        </CardContent>
      </Card>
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
  )
}