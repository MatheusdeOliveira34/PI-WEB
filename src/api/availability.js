import { api, apiError } from '@/api/http'

export async function createSlots(request) {
  try {
    const { data } = await api.post('/availability-slots', request)
    return data
  } catch (error) {
    apiError(error, 'Não foi possível criar os horários')
  }
}

// params: { from, to, professorIds (texto "4,7,9"), onlyCompatible }
export async function listSlots(params) {
  try {
    const { data } = await api.get('/availability-slots', { params })
    return data
  } catch (error) {
    apiError(error, 'Não foi possível carregar os horários')
  }
}

export async function deleteSlot(id) {
  try {
    await api.delete(`/availability-slots/${id}`)
  } catch (error) {
    apiError(error, 'Não foi possível excluir o horário')
  }
}

export async function respondSlot(id, status) {
  try {
    const { data } = await api.post(`/availability-slots/${id}/response`, { status })
    return data
  } catch (error) {
    apiError(error, 'Não foi possível registrar a disponibilidade')
  }
}
