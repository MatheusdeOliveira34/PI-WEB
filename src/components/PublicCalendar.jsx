import { useEffect, useState } from 'react'
import { Box, Button, CloseButton, Dialog, Portal, Stack, Text } from '@chakra-ui/react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import classicThemePlugin from '@fullcalendar/react/themes/classic'
import ptBrLocale from '@fullcalendar/react/locales/pt-br'
import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import '@fullcalendar/react/themes/classic/palette.css'
import { listPublicAppointments } from '@/api/appointments'

function formatWhen(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function PublicCalendar() {
  const [events, setEvents] = useState([])
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let active = true

    listPublicAppointments()
      .then((appointments) => {
        if (!active) return
        setEvents(
          appointments.map((appointment) => ({
            id: String(appointment.id),
            title: appointment.studentName,
            start: appointment.start,
            end: appointment.end,
            extendedProps: {
              studentName: appointment.studentName,
              professors: appointment.professors ?? [],
              start: appointment.start,
              end: appointment.end,
            },
          })),
        )
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Não foi possível carregar a agenda')
        }
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <Box h="100%" display="flex" flexDirection="column" gap="3">
      {error ? (
        <Text color="red.500" fontSize="sm">
          {error}
        </Text>
      ) : null}
      <Box flex="1" minH="0">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, classicThemePlugin]}
          initialView="dayGridMonth"
          locale={ptBrLocale}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          height="100%"
          events={events}
          eventClick={(info) => setSelected(info.event.extendedProps)}
        />
      </Box>

      <Dialog.Root open={Boolean(selected)} onOpenChange={(details) => { if (!details.open) setSelected(null) }}>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>Detalhes da banca</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Stack gap="3">
                  <Text>Usuário: {selected?.studentName}</Text>
                  <Text>Início: {formatWhen(selected?.start)}</Text>
                  <Text>Fim: {formatWhen(selected?.end)}</Text>
                  <Text>Professores da banca:</Text>
                  {(selected?.professors ?? []).map((name) => (
                    <Text key={name} pl="3">{name}</Text>
                  ))}
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                  Fechar
                </Button>
              </Dialog.Footer>
              <Dialog.CloseTrigger asChild>
                <CloseButton size="sm" />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Box>
  )
}
