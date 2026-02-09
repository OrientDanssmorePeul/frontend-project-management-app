import api from './api'

const createAllowedUser = async (body, headers) => {
    try {
        const response = await api.post(`/userInProj/create`,body ,headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const userPermission = async (body, headers) => {
    try {
        const response = await api.post(`/userInProj/permission`,body ,headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const updateUserPermission = async (body, headers, param) => {
    try {
        const response = await api.patch(`/userInProj/tweak/${param}`,body ,headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const findAllowedUser = async (param, headers) => {
    try {
        const response = await api.get(`/userInProj/get/${param}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

const deleteUser = async (user_id, headers) => {
    try {
        const response = await api.delete(`/userInProj/remove/${user_id}`, headers)
        return response.data
    } catch (error) {
        throw error
    }
}

export { createAllowedUser, findAllowedUser, updateUserPermission, deleteUser, userPermission }