import api from './api'

const createProject = async (body, headers) => {
    try {
        const response = await api.post(`/project/create`, body, headers)
        return response.data
    } catch (error) {
        console.log(error)
    }
}

const getProjects = async (user, headers, filters) => {
    try {
        const response = await api.get(`/project/get/${user}`, { ...headers, params: filters })
        return response.data
    } catch (error) {
        throw error
    }
}


const loadCurrent = async (body, headers) => {
    try {
        const response = await api.post(`/project/get`, body, headers)
        return response.data
    } catch (error) {
        throw error
    }
}
const editProject = async (body, headers, param) => {
    try {
        const response =  await api.patch(`/project/tweak/${param}`, body, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const deleteProject = async (param, headers) => {
    try {
        const response =  await api.delete(`/project/delete/${param}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}
export {createProject, getProjects, editProject, loadCurrent, deleteProject}