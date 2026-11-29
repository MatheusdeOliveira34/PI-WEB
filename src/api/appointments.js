import { api, apiError } from '@/api/http'

export async function listPublicAppointments() {
  try {
    const { data } = await api.get('/appointments/public')
    return data
  } catch (error) {
    apiError(error, 'Não foi possível carregar a agenda')
  }
}

// params (só ADMIN): { from, to, professorIds (texto "4,7"), onlyConfirmed }
export async function listAppointments(params) {
  try {
    const { data } = await api.get('/appointments', { params })
    return data
  } catch (error) {
    apiError(error, 'Não foi possível carregar os agendamentos')
  }
}

export async function createAppointment(appointment) {
  try {
    const { data } = await api.post('/appointments', appointment)
    return data
  } catch (error) {
    apiError(error, 'Não foi possível salvar o agendamento')
  }
}

export async function updateAppointment(id, appointment) {
  try {
    const { data } = await api.put(`/appointments/${id}`, appointment)
    return data
  } catch (error) {
    apiError(error, 'Não foi possível salvar o agendamento')
  }
}

export async function deleteAppointment(id) {
  try {
    await api.delete(`/appointments/${id}`)
  } catch (error) {
    apiError(error, 'Não foi possível excluir o agendamento')
  }
}

export async function respondAppointment(id, status) {
  try {
    const { data } = await api.post(`/appointments/${id}/response`, { status })
    return data
  } catch (error) {
    apiError(error, 'Não foi possível registrar a resposta')
  }
}
