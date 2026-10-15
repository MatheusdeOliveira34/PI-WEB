import { useEffect, useState } from 'react'
import { Box, Text } from '@chakra-ui/react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import classicThemePlugin from '@fullcalendar/react/themes/classic'
import ptBrLocale from '@fullcalendar/react/locales/pt-br'
import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import '@fullcalendar/react/themes/classic/palette.css'
import {
  createAppointment,
  deleteAppointment,
  listAppointments,
  respondAppointment,
  updateAppointment,
} from '@/api/appointments'
import { listUsers } from '@/api/users'
import { getUsername, isAdmin } from '@/auth/session'
import { AppointmentDialog } from '@/components/AppointmentDialog'

const STATUS_COLORS = {
  PENDING: '#d69e2e',
  ACCEPTED: '#38a169',
  DECLINED: '#e53e3e',
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function toInputValue(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toApiDate(value) {
  const date = value instanceof Date ? value : new Date(value)
  return `${toInputValue(date)}:00`
}

function toEvent(appointment, admin) {
  const participants = appointment.participants ?? []
  const status = admin ? null : participants[0]?.status
  const color = status ? STATUS_COLORS[status] : undefined

  return {
    id: String(appointment.id),
    title: appointment.title,
    start: appointment.start,
    end: appointment.end,
    backgroundColor: color,
    borderColor: color,
    extendedProps: {
      participants,
      studentName: appointment.studentName ?? '',
    },
  }
}

function atTime(date, hours, minutes) {
  const next = new Date(date)
  next.setHours(hours, minutes, 0, 0)
  return next
}

function selectionToRange(info) {
  if (!info.allDay) {
    const start = info.start
    const end = info.end > start ? info.end : new Date(start.getTime() + 30 * 60 * 1000)
    return { start, end }
  }

  const start = atTime(info.start, 9, 0)
  const lastDay = new Date(info.end)
  lastDay.setDate(lastDay.getDate() - 1)
  const end = atTime(lastDay, 10, 0)
  if (end <= start) {
    return { start, end: atTime(info.start, 10, 0) }
  }
  return { start, end }
}

export function CalendarPage() {
  const admin = isAdmin()
  const [events, setEvents] = useState([])
  const [users, setUsers] = useState([])
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')

  useEffect(() => {
    let active = true

    listAppointments()
      .then((appointments) => {
        if (active) {
          setEvents(appointments.map((appointment) => toEvent(appointment, admin)))
        }
      })
      .catch((err) => {
        if (active) {
          setPageError(err.message || 'Não foi possível carregar os agendamentos')
        }
      })

    if (admin) {
      listUsers()
        .then((people) => {
          if (!active) return
          const email = (getUsername() || '').toLowerCase()
          setUsers(people.filter((person) => person.email?.toLowerCase() !== email))
        })
        .catch((err) => {
          if (active) {
            setPageError(err.message || 'Não foi possível carregar os usuários')
          }
        })
    }

    return () => {
      active = false
    }
  }, [admin])

  function openDraft(range, existing) {
    setError('')
    setDraft({
      id: existing?.id ?? null,
      title: existing?.title ?? '',
      studentName: existing?.studentName ?? '',
      start: toInputValue(range.start),
      end: toInputValue(range.end),
      userIds: (existing?.participants ?? []).map((participant) => participant.userId),
      participants: existing?.participants ?? [],
    })
    setOpen(true)
  }

  function handleSelect(info) {
    if (!admin) return
    openDraft(selectionToRange(info))
    info.view.calendar.unselect()
  }

  function handleEventClick(info) {
    const start = info.event.start
    const end = info.event.end ?? new Date(start.getTime() + 60 * 60 * 1000)
    openDraft(
      { start, end },
      {
        id: info.event.id,
        title: info.event.title,
        studentName: info.event.extendedProps.studentName ?? '',
        participants: info.event.extendedProps.participants ?? [],
      },
    )
  }

  async function handleEventChange(info) {
    const start = info.event.start
    const end = info.event.end
    if (!start || !end) {
      info.revert()
      return
    }

    const participants = info.event.extendedProps.participants ?? []

    try {
      const saved = await updateAppointment(info.event.id, {
        title: info.event.title,
        studentName: info.event.extendedProps.studentName ?? '',
        start: toApiDate(start),
        end: toApiDate(end),
        userIds: participants.map((participant) => participant.userId),
      })
      const event = toEvent(saved, true)
      setEvents((current) => current.map((item) => (item.id === event.id ? event : item)))
      setPageError('')
    } catch (err) {
      info.revert()
      setPageError(err.message || 'Não foi possível salvar o agendamento')
    }
  }

  function handleDraftChange(patch) {
    setDraft((current) => (current ? { ...current, ...patch } : current))
  }

  function handleToggleUser(userId) {
    setDraft((current) => {
      if (!current) return current
      const selected = current.userIds.includes(userId)
      return {
        ...current,
        userIds: selected
          ? current.userIds.filter((id) => id !== userId)
          : [...current.userIds, userId],
      }
    })
  }

  function handleOpenChange(nextOpen) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setError('')
    }
  }

  function replaceEvent(saved) {
    const nextEvent = toEvent(saved, admin)
    setEvents((current) => {
      const exists = current.some((item) => item.id === nextEvent.id)
      if (!exists) return [...current, nextEvent]
      return current.map((item) => (item.id === nextEvent.id ? nextEvent : item))
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const title = draft.title.trim()
    const studentName = draft.studentName.trim()
    const start = new Date(draft.start)
    const end = new Date(draft.end)

    if (!title) {
      setError('Informe o título do agendamento')
      return
    }

    if (!studentName) {
      setError('Informe o nome do aluno')
      return
    }

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      setError('O horário de fim precisa ser depois do início')
      return
    }

    if (!draft.userIds.length) {
      setError('Selecione pelo menos um professor')
      return
    }

    const payload = {
      title,
      studentName,
      start: toApiDate(start),
      end: toApiDate(end),
      userIds: draft.userIds,
    }

    try {
      const saved = draft.id
        ? await updateAppointment(draft.id, payload)
        : await createAppointment(payload)
      replaceEvent(saved)
      setPageError('')
      setOpen(false)
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o agendamento')
    }
  }

  async function handleDelete() {
    try {
      await deleteAppointment(draft.id)
      setEvents((current) => current.filter((item) => item.id !== String(draft.id)))
      setPageError('')
      setOpen(false)
    } catch (err) {
      setError(err.message || 'Não foi possível excluir o agendamento')
    }
  }

  async function handleRespond(status) {
    try {
      const saved = await respondAppointment(draft.id, status)
      replaceEvent(saved)
      setPageError('')
      setOpen(false)
    } catch (err) {
      setError(err.message || 'Não foi possível registrar a resposta')
    }
  }

  return (
    <Box h="calc(100svh - 4rem)" display="flex" flexDirection="column" gap="4">
      <Text fontSize="sm" color="gray.600">
        {admin
          ? 'Clique ou arraste um horário para marcar um agendamento.'
          : 'Abra um agendamento para aceitar ou recusar. Amarelo está pendente, verde aceito e vermelho recusado.'}
      </Text>

      {pageError ? (
        <Text color="red.500" fontSize="sm">
          {pageError}
        </Text>
      ) : null}

      <Box flex="1" minH="0">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, classicThemePlugin]}
          initialView="dayGridMonth"
          locale={ptBrLocale}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          height="100%"
          nowIndicator
          selectable={admin}
          selectMirror
          editable={admin}
          eventOverlap
          selectOverlap
          events={events}
          select={handleSelect}
          eventClick={handleEventClick}
          eventChange={admin ? handleEventChange : undefined}
        />
      </Box>

      <AppointmentDialog
        open={open}
        draft={draft}
        error={error}
        users={users}
        mode={admin ? 'manage' : 'respond'}
        onOpenChange={handleOpenChange}
        onDraftChange={handleDraftChange}
        onToggleUser={handleToggleUser}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        onRespond={handleRespond}
      />
    </Box>
  )
}
