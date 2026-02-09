import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Link as MuiLink, 
  Stack 
} from '@mui/material';
import { createUser } from '../utils/userApi' 
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const outlinedStyles = {
  "& .MuiOutlinedInput-root": {
    "&.Mui-focused fieldset": { borderColor: "#24a754" }
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#24a754" }
};

const Register = () => {

    const navigate = useNavigate()
    const [conflict, setConflict] = useState("")
    const nameRef = useRef(null)
    const emailRef = useRef(null)
    const passwordRef = useRef(null)

    const handleRegister = async (e) => {
        e.preventDefault()
        try {
            if(!nameRef.current.value || !emailRef.current.value || !passwordRef.current.value ){
                console.log("All Fields Must Not Be Empty")
                return
            }
            const body = {
                name: nameRef.current.value,
                email: emailRef.current.value,
                password: passwordRef.current.value
            }
            const create = await createUser(body)
            
            if(create){
                navigate(`/login`)
            }

        } catch (error) {
            if(error.message === "This Email has already exists."){
                setConflict(error.message)
            }
            console.log(error)
        }
    }

    const handleReset = (e) => {
        if(e.target.value){
            setConflict("")
            return
        }
        return
    }

    return (
        <Box sx={{ minHeight: "100vh", backgroundColor: "#F8FAF8", display: "flex", alignItems: "center", justifyContent: "center", px: 2, py: 4 }}>
            <Box sx={{ display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    borderRadius: "16px", 
                    width: { xs: "100%", sm: "80%", lg: "800px" }, 
                    backgroundColor: "white",
                    overflow: "hidden",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                    border: "1px solid #E0E0E0"
                }} 
            >
                <Box sx={{ 
                        flex: 1,
                        background: "linear-gradient(135deg, #24a754 0%, #1A332C 100%)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        p: 4,
                        textAlign: "center",
                        color: "white"
                    }}
                >
                    <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>Project Management</Typography>
                    <Typography sx={{ opacity: 0.8, fontSize: "14px", lineHeight: 1.6 }}>Join our community and start organizing your tasks, team, and time effectively.</Typography>
                </Box>
                <Box onSubmit={handleRegister} component="form" 
                    sx={{ 
                        flex: 1.2,
                        p: { xs: 4, md: 6 },
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center"
                    }}
                >
                    <Typography sx={{ color: "#1A332C", fontWeight: 800, fontSize: "26px", mb: 1 }}>Create Account</Typography>
                    <Typography sx={{ color: "#666", fontSize: "14px", mb: 4 }}>Get started with your free account today.</Typography>
                    <Stack spacing={2.5}>
                        <TextField
                            inputRef={nameRef}
                            id='name'
                            label='Full Name'
                            variant='outlined'
                            fullWidth
                            autoComplete="off"
                            sx={outlinedStyles}
                        />
                        <TextField
                            error={!!conflict}
                            helperText={conflict}
                            inputRef={emailRef}
                            onChange={handleReset}
                            id='email'
                            type='email'
                            label='Email Address'
                            variant='outlined'
                            fullWidth
                            sx={outlinedStyles}
                        />                           
                        <TextField
                            inputRef={passwordRef}
                            id='password'
                            type='password'
                            label='Create Password'
                            variant='outlined'
                            fullWidth
                            sx={outlinedStyles}
                        />
                        
                        <Button type='submit' variant='contained' fullWidth
                            sx={{
                                mt: 2,
                                py: 1.5,
                                backgroundColor: "#24a754",
                                color: "#fff",
                                fontWeight: "bold",
                                textTransform: "none",
                                borderRadius: 2,
                                fontSize: "16px",
                                "&:hover": { backgroundColor: "#1e8e46" }
                            }}
                        >
                            Register
                        </Button>
                    </Stack>

                    <MuiLink component={Link} to="/login"
                        sx={{
                            mt: 3,
                            textAlign: "center",
                            color: "#666",
                            fontSize: "14px",
                            textDecoration: "none",
                            "&:hover": { color: "#24a754" },
                        }}
                    >
                        Already have an account? <span style={{ color: "#24a754", fontWeight: 700 }}>Login</span>
                    </MuiLink>   
                </Box>
            </Box>
        </Box>          
    )
}

export default Register