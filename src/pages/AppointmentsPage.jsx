import { useEffect, useState } from 'react'
import { Alert, Badge, Stack, Tabs } from '@chakra-ui/react'
import { listAppointments, respondAppointment } from '@/api/appointments'
import { listSlots, respondSlot } from '@/api/availability'
import { ProfessorAvailability } from '@/components/ProfessorAvailability'
import { ProfessorBoards } from '@/components/ProfessorBoards'
import { LoadingList, PageHeader } from '@/components/ui/common'
import { CalendarCheckIcon, ClipboardCheckIcon } from '@/components/ui/icons'
import { toaster } from '@/components/ui/toast'

function byStart(first, second) {
  return new Date(first.start) - new Date(second.start)
}

function TabCount({ value }) {
  if (!value) return null
  return (
    <Badge colorPalette="yellow" variant="solid" borderRadius="full" size="sm">
      {value}
    </Badge>
  )
}

export function AppointmentsPage() {
  const [slots, setSlots] = useState([])
  const [appointments, setAppointments] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState('availability')

  useEffect(() => {
    let active = true

    Promise.all([listSlots(), listAppointments()])
      .then(([slotItems, appointmentItems]) => {
        if (!active) return
        setSlots(slotItems)
        setAppointments([...appointmentItems].sort(byStart))
      })
      .catch((err) => {
        if (active) setError(err.message || 'Não foi possível carregar os dados')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function replaceSlot(saved) {
    setSlots((current) => current.map((item) => (item.id === saved.id ? saved : item)))
  }

  async function run(action, successTitle) {
    setBusy(true)
    try {
      await action()
      toaster.create({ type: 'success', title: successTitle })
    } catch (err) {
      toaster.create({ type: 'error', title: 'Não foi possível salvar', description: err.message })
    } finally {
      setBusy(false)
    }
  }

  function handleRespondSlot(id, status) {
    return run(
      async () => replaceSlot(await respondSlot(id, status)),
      status === 'ACCEPTED' ? 'Marcado como disponível' : 'Marcado como indisponível',
    )
  }

  function handleRespondDay(items, status) {
    return run(async () => {
      for (const item of items) {
        replaceSlot(await respondSlot(item.id, status))
      }
    }, `${items.length} horários atualizados`)
  }

  function handleRespondBoard(id, status) {
    return run(async () => {
      const saved = await respondAppointment(id, status)
      setAppointments((current) => current.map((item) => (item.id === saved.id ? saved : item)))
    }, status === 'ACCEPTED' ? 'Presença confirmada' : 'Resposta registrada')
  }

  const pendingSlots = slots.filter((slot) => slot.myResponse === 'PENDING' && !slot.locked).length
  const pendingBoards = appointments.filter(
    (item) => item.participants?.[0]?.status === 'PENDING' && new Date(item.start) > new Date(),
  ).length
  const pendingTotal = pendingSlots + pendingBoards

  return (
    <Stack gap="6">
      <PageHeader
        title="Meus agendamentos"
        description="Em Disponibilidade você diz quando pode. Em Bancas você confirma presença na banca já marcada."
      />

      {error ? (
        <Alert.Root status="error" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>{error}</Alert.Title>
        </Alert.Root>
      ) : null}

      {!loading && pendingTotal > 0 ? (
        <Alert.Root status="warning" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>
            Você tem {pendingTotal} {pendingTotal === 1 ? 'resposta pendente' : 'respostas pendentes'}.
          </Alert.Title>
        </Alert.Root>
      ) : null}

      {loading ? (
        <LoadingList rows={4} height="16" />
      ) : (
        <Tabs.Root value={tab} onValueChange={(details) => setTab(details.value)} variant="line">
          <Tabs.List>
            <Tabs.Trigger value="availability">
              <CalendarCheckIcon /> Disponibilidade <TabCount value={pendingSlots} />
            </Tabs.Trigger>
            <Tabs.Trigger value="boards">
              <ClipboardCheckIcon /> Bancas <TabCount value={pendingBoards} />
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="availability" pt="6">
            <ProfessorAvailability
              slots={slots}
              busy={busy}
              onRespond={handleRespondSlot}
              onRespondDay={handleRespondDay}
            />
          </Tabs.Content>
          <Tabs.Content value="boards" pt="6">
            <ProfessorBoards appointments={appointments} busy={busy} onRespond={handleRespondBoard} />
          </Tabs.Content>
        </Tabs.Root>
      )}
    </Stack>
  )
}
