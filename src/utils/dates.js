function pad(value) {
  return String(value).padStart(2, '0')
}

export function formatTime(value) {
  return new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// "Ter., 01/12"
export function formatDay(value) {
  return capitalize(new Date(value).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }))
}

// "Terça-feira, 1 de dezembro"
export function formatLongDay(value) {
  return capitalize(new Date(value).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))
}

// "08:00–09:00"
export function formatRange(start, end) {
  return `${formatTime(start)}–${formatTime(end)}`
}

export function isToday(value) {
  return new Date(value).toDateString() === new Date().toDateString()
}

// Valor do <input type="datetime-local">: 2026-12-01T08:00
export function toInputValue(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// Formato que a API espera: 2026-12-01T08:00:00
export function toApiDate(value) {
  const date = value instanceof Date ? value : new Date(value)
  return `${toInputValue(date)}:00`
}

// Agrupa itens com campo start por dia, mantendo a ordem.
export function groupByDay(items) {
  const groups = []
  for (const item of items) {
    const key = item.start.slice(0, 10)
    const last = groups[groups.length - 1]
    if (last && last.key === key) {
      last.items.push(item)
    } else {
      groups.push({ key, items: [item] })
    }
  }
  return groups
}
