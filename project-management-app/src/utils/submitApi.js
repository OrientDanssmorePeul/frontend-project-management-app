import api from './api'

const createSubmit = async (body, headers) => {
    try {
        const response = await api.post(`/submit/create`, body, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const showSubmit = async (param, headers, filters) => {
    try {
        const response = await api.get(`/submit/get/${param}`, { ...headers, params: filters })
        return response.data
    } catch (error) {
        throw error
    }
}

const taskSubmits = async (param, headers) => {
    try {
        const response = await api.get(`/submit/getAll/${param}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const deleteSubmit = async (param, headers) => {
    try {
        const response = await api.delete(`/submit/delete/${param}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

export { createSubmit, showSubmit, deleteSubmit, taskSubmits }