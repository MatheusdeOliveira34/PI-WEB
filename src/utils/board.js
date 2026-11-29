import { toApiDate, toInputValue } from '@/utils/dates'

// Regras do formulário de banca, usadas pelas telas de Bancas e Disponibilidade.
export const MIN_PROFESSORS = 3
export const MAX_PROFESSORS = 5

export function newDraft({ start, end, userIds = [], slotId = null, slotLabel = '' }) {
  const startValue = toInputValue(start)
  const endValue = toInputValue(end)
  return {
    id: null,
    title: '',
    theme: '',
    studentName: '',
    advisorId: '',
    coAdvisorId: '',
    start: startValue,
    end: endValue,
    originalStart: startValue,
    originalEnd: endValue,
    userIds,
    participants: [],
    overallStatus: null,
    slotId,
    slotLabel,
  }
}

export function draftFromBoard(board) {
  const start = toInputValue(new Date(board.start))
  const end = toInputValue(new Date(board.end))
  return {
    id: board.id,
    title: board.title ?? '',
    theme: board.theme ?? '',
    studentName: board.studentName ?? '',
    advisorId: board.advisor?.id ?? '',
    coAdvisorId: board.coAdvisor?.id ?? '',
    start,
    end,
    originalStart: start,
    originalEnd: end,
    userIds: (board.participants ?? []).map((participant) => participant.userId),
    participants: board.participants ?? [],
    overallStatus: board.overallStatus,
    slotId: board.slotId,
    slotLabel: '',
  }
}

export function sizeError(count) {
  if (count < MIN_PROFESSORS) return `Selecione pelo menos ${MIN_PROFESSORS} professores.`
  if (count > MAX_PROFESSORS) return `A banca pode ter no máximo ${MAX_PROFESSORS} professores.`
  return ''
}

// Devolve a mensagem do primeiro problema, ou '' se o formulário está ok.
export function validateDraft(draft) {
  if (!draft.title.trim()) return 'Informe o título do trabalho'
  if (!draft.theme.trim()) return 'Informe o tema do TCC'
  if (!draft.studentName.trim()) return 'Informe o nome do aluno'
  if (!draft.advisorId) return 'Escolha o orientador'
  const start = new Date(draft.start)
  const end = new Date(draft.end)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return 'O fim precisa ser depois do início'
  }
  return sizeError(draft.userIds.length)
}

export function toPayload(draft) {
  return {
    title: draft.title.trim(),
    theme: draft.theme.trim(),
    studentName: draft.studentName.trim(),
    advisorId: Number(draft.advisorId),
    coAdvisorId: draft.coAdvisorId ? Number(draft.coAdvisorId) : null,
    start: toApiDate(draft.start),
    end: toApiDate(draft.end),
    userIds: draft.userIds,
    slotId: draft.slotId ?? null,
  }
}
