import api from './api'

const uploadFile = async (body) => {
    try {
        const response = await api.post(`/file/upload`, body)
        return response.data
    } catch (error) {
        throw error
    }
}

const retrive = async (body) => {
    try {
        const response = await api.post(`/file`, body)
        return response.data
    } catch (error) {
        throw error
    }
}

const fileContent = async (params) => {
    try {
        const response = await api.get(`/file/${params}`)
        return response.data
    } catch (error) {
        throw error
    }
}

export { retrive, uploadFile, fileContent }