import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './componensts/Dashboard'
import Login from './componensts/Login'
import Register from './componensts/Register'
import Project from './componensts/Project'
import ConfigureProject from './componensts/ConfigureProject'
import YourProjects from './componensts/AllProjects'
import AddTask from './componensts/tasks/AddTask'
import TaskInfo from './componensts/tasks/TaskInfo'
import MySubmissions from './componensts/MySubmitted'
import TaskEdit from './componensts/tasks/EditTask'


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/dashboard' element={<Dashboard/>}/>
        <Route path='/yourProjects' element={<YourProjects/>}/>
        <Route path='/submissions' element={<MySubmissions/>}/>
        <Route path='/dashboard/:projectName' element={<Project/>}/>
        <Route path='/dashboard/:projectName/edit' element={<ConfigureProject/>}/>
        <Route path='/dashboard/:projectName/addTask' element={<AddTask/>}/>
        <Route path='/dashboard/:projectName/:taskName/editTask' element={<TaskEdit/>}/>
        <Route path='/dashboard/:projectName/:taskName/submit' element={<TaskInfo/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
