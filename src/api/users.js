import { api, apiError } from '@/api/http'

export async function listUsers() {
  try {
    const { data } = await api.get('/users')
    return data
  } catch (error) {
    apiError(error, 'Não foi possível carregar os usuários')
  }
}
