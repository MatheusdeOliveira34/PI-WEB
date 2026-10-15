import { api, apiError } from '@/api/http'

export async function login(username, password) {
  try {
    const { data } = await api.post('/login', { username, password })
    return data
  } catch (error) {
    if (!error.response) {
      throw new TypeError('Falha ao conectar com o servidor')
    }
    throw new Error('Usuário ou senha inválidos')
  }
}

export async function register({ name, email, password }) {
  try {
    const { data } = await api.post('/users', { name, email, password })
    return data
  } catch (error) {
    apiError(error, 'Não foi possível cadastrar')
  }
}
