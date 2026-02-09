import api from './api'

const createUser = async (body) => {
  try {
    const response = await api.post(`/user/register`, body)
    return response.data

  } catch (error) {

    if(error.response.data.message){
      const storeError = error.response.data.message
      throw new Error(storeError)
    }

    console.log(error)
  }
}

const loginUser = async (body) => {
  try {
    const response = await api.post(`/user/login`, body)
    return response.data

  } catch (error) {

    if(error.response.status === 401){
      const storeError = error.response.data
      throw new Error(storeError)
    }
    console.log(error)
  }
}

const findUser = async (param) => {
  try {
    const response = await api.get(`/user/${param}`)
    return response.data

  } catch (error) {
    throw error
  }
}


export { createUser, loginUser, findUser }