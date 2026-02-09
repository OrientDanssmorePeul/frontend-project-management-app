import { TextField, Box, Stack, Typography, Button, Link as MuiLink } from '@mui/material'
import { Link, useNavigate } from 'react-router-dom'
import { useState, useRef } from 'react'
import { loginUser } from '../utils/userApi'

const Login = () => {

    const navigate = useNavigate()
    const [emailErr, setEmailError] = useState("")
    const [passErr, setPassError] = useState("")
    const emailRef = useRef(null)
    const passwordRef = useRef(null)

    const handleLogin = async (e) => {
        e.preventDefault()
        try {

            if(!emailRef.current.value || !passwordRef.current.value ){
                console.log("All Fields Must Not Be Empty")
                return
            }

            const body = {
                email: emailRef.current.value,
                password: passwordRef.current.value
            }

            const loginInfo = await loginUser(body)

            if(loginInfo){
                localStorage.setItem("user", JSON.stringify(loginInfo))
                localStorage.setItem("email", body.email)
                navigate(`/dashboard`)
            }

        } catch (error) {
            if(error.message === "There are no user with this email"){
                setEmailError(error.message)
                return
            }else if(error.message === "Invalid Credentials"){
                setPassError(error.message)
                return
            }
            console.log(error)
        }
    }

    return(
        <>
            <Box sx={{minHeight: "100vh", backgroundColor: "#F8FAF8",  display: "flex", alignItems: "center", justifyContent: "center", px: 2}}>
                <Box component="form" onSubmit={handleLogin}
                    sx={{ 
                        borderRadius: "16px", // Softer corners
                        width: { xs: "100%", sm: "400px" }, 
                        backgroundColor: "white",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.05)", // Soft shadow
                        border: "1px solid #E0E0E0", // Matches Project Section border
                        p: 4,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center"
                    }} 
                >
                    <Typography sx={{ color: "#1A332C", fontWeight: 800, fontSize: "24px", mb: 1 }}>Welcome Back</Typography>
                    <Typography sx={{ color: "#666", fontSize: "14px", mb: 4 }}>
                        Login to manage your projects
                    </Typography>
                    <Stack spacing={3} sx={{ width: "100%", mb: 4 }}>
                        <TextField
                            error={!!emailErr}
                            helperText={emailErr}
                            inputRef={emailRef}
                            onChange={(e) => setEmailError("")}
                            id='email'
                            type='email'
                            label='Email Address'
                            variant='outlined' // Clean outlined style
                            fullWidth
                            size="medium"
                            autoComplete="on"
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#24a754" }
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#24a754" }
                            }}
                        />
                        <TextField
                            error={!!passErr}
                            helperText={passErr}
                            inputRef={passwordRef}
                            onChange={(e) => setPassError("")}
                            id='password'
                            type='password'
                            label='Password'
                            variant='outlined'
                            fullWidth
                            size="medium"
                            autoComplete="off"
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#24a754" }
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#24a754" }
                            }}
                        />
                    </Stack>

                    <Button type='submit' fullWidth variant='contained'
                        sx={{ 
                            py: 1.5, 
                            backgroundColor: "#24a754", // Matches dashboard primary green
                            fontWeight: "bold", 
                            textTransform: "none",
                            borderRadius: 2,
                            fontSize: "16px",
                            "&:hover": { backgroundColor: "#1e8e46" } 
                        }}
                    >
                        Login
                    </Button>

                    <MuiLink component={Link} to="/register"
                        sx={{
                            mt: 3,
                            color: "#666",
                            fontSize: "14px",
                            textDecoration: "none",
                            fontWeight: 500,
                            "&:hover": { color: "#24a754" },
                        }}
                    >
                        Don't have an account? <span style={{ color: "#24a754", fontWeight: 700 }}>Register</span>
                    </MuiLink>           
                </Box>
            </Box>         
        </>
    )
}
    
export default Login