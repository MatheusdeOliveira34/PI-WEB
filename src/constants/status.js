// Rótulos e cores de status num lugar só. Nenhuma tela calcula cor: o backend manda o status pronto.

// Resposta de um professor à banca.
export const RESPONSE = {
  PENDING: { label: 'Pendente', color: 'yellow' },
  ACCEPTED: { label: 'Confirmado', color: 'green' },
  DECLINED: { label: 'Não poderá', color: 'red' },
}

// Resposta do professor a um horário proposto.
export const AVAILABILITY = {
  PENDING: { label: 'Sem resposta', color: 'yellow' },
  ACCEPTED: { label: 'Disponível', color: 'green' },
  DECLINED: { label: 'Indisponível', color: 'red' },
}

// Status geral da banca (overallStatus).
export const OVERALL = {
  WAITING: {
    label: 'Aguardando',
    color: 'yellow',
    hex: '#d69e2e',
    description: 'Aguardando a confirmação de todos os professores.',
  },
  CONFIRMED: {
    label: 'Confirmada',
    color: 'green',
    hex: '#38a169',
    description: 'Todos confirmaram. A banca já aparece na agenda pública.',
  },
  DECLINED: {
    label: 'Recusada',
    color: 'red',
    hex: '#e53e3e',
    description: 'Algum professor não poderá comparecer. A banca não vai para a agenda pública.',
  },
}

// Cor do horário no cruzamento (matchStatus).
export const MATCH = {
  COMPATIBLE: { label: 'Compatível', color: 'green' },
  WAITING: { label: 'Aguardando', color: 'yellow' },
  INCOMPATIBLE: { label: 'Incompatível', color: 'red' },
}

// Estado de cada professor num horário do cruzamento.
export const PROFESSOR_STATE = {
  AVAILABLE: { label: 'Disponível', color: 'green' },
  WAITING: { label: 'Aguardando', color: 'yellow' },
  UNAVAILABLE: { label: 'Indisponível', color: 'red' },
  OCCUPIED: { label: 'Ocupado em banca', color: 'red' },
  NOT_INVITED: { label: 'Não convidado', color: 'gray' },
}
