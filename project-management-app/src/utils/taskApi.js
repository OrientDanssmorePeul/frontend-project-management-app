import api from './api'

const createTask = async (body, headers) => {
    try {
        const response = await api.post(`/task/create`, body, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const showTask = async (project, headers) => {
    try {
        const response = await api.get(`/task/get/${project}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const taskInfo = async (param, headers) => {
    try {
        const response = await api.get(`/task/${param}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const removeTask = async (param, headers) => {
    try {
        const response = await api.delete(`/task/delete/${param}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const updateTask = async (param, body, headers) => {
    try {
        const response = await api.put(`/task/update/${param}`, body, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

export {showTask, createTask, taskInfo, removeTask, updateTask}