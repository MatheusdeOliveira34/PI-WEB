import { useEffect, useState } from 'react'
import { Alert, Badge, Button, Flex, Heading, HStack, IconButton, Stack, Text } from '@chakra-ui/react'
import { createAppointment } from '@/api/appointments'
import { deleteSlot, listSlots } from '@/api/availability'
import { listUsers } from '@/api/users'
import { AppointmentDialog } from '@/components/AppointmentDialog'
import { FilterPanel } from '@/components/FilterPanel'
import { SlotGeneratorDialog } from '@/components/SlotGeneratorDialog'
import { ConfirmDialog, EmptyMessage, LoadingList, PageHeader, Panel, StatusBadge } from '@/components/ui/common'
import { CalendarCheckIcon, CheckIcon, PlusIcon, TrashIcon } from '@/components/ui/icons'
import { toaster } from '@/components/ui/toast'
import { MATCH, PROFESSOR_STATE } from '@/constants/status'
import { MIN_PROFESSORS, newDraft, toPayload, validateDraft } from '@/utils/board'
import { formatDay, formatLongDay, formatRange, groupByDay } from '@/utils/dates'

const EMPTY_FILTER = { professorIds: [], from: '', to: '', onlyCompatible: false }

// [singular, plural] do resumo acima da lista
const SUMMARY_LABEL = {
  COMPATIBLE: ['compatível', 'compatíveis'],
  WAITING: ['aguardando', 'aguardando'],
  INCOMPATIBLE: ['incompatível', 'incompatíveis'],
}

function SlotCard({ slot, onCreateBoard, onDelete }) {
  const match = MATCH[slot.matchStatus]
  const ready = slot.matchStatus === 'COMPATIBLE' && slot.professors.length >= MIN_PROFESSORS

  return (
    <Panel borderLeftWidth="4px" borderLeftColor={`${match.color}.500`}>
      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" gap="4">
        <Stack gap="3" minW="0">
          <HStack gap="3" wrap="wrap">
            <Text fontWeight="semibold" fontSize="lg">
              {formatRange(slot.start, slot.end)}
            </Text>
            <StatusBadge meta={match} size="md" />
            {slot.appointmentIds.length ? (
              <Badge colorPalette="blue" variant="subtle">
                <CheckIcon boxSize="3" /> Banca criada
              </Badge>
            ) : null}
          </HStack>
          <HStack gap="1.5" wrap="wrap">
            {slot.professors.map((professor) => (
              <StatusBadge key={professor.id} meta={PROFESSOR_STATE[professor.state]}>
                {professor.name} · {PROFESSOR_STATE[professor.state].label}
              </StatusBadge>
            ))}
          </HStack>
        </Stack>
        <HStack gap="2" align="flex-start" flexShrink="0">
          <Button size="sm" colorPalette="blue" variant={ready ? 'solid' : 'outline'} onClick={() => onCreateBoard(slot)}>
            Criar banca
          </Button>
          <IconButton size="sm" variant="ghost" colorPalette="red" aria-label="Excluir horário" onClick={() => onDelete(slot)}>
            <TrashIcon />
          </IconButton>
        </HStack>
      </Flex>
    </Panel>
  )
}

// Cruzamento de disponibilidade (ADMIN): proponha horários, veja quem pode e crie a banca.
export function AvailabilityPage() {
  const [professors, setProfessors] = useState([])
  const [filter, setFilter] = useState(EMPTY_FILTER)
  const [slots, setSlots] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [generatorKey, setGeneratorKey] = useState(0)
  const [generatorOpen, setGeneratorOpen] = useState(false)
  const [draft, setDraft] = useState(null)
  const [draftError, setDraftError] = useState('')
  const [saving, setSaving] = useState(false)
  const [slotToDelete, setSlotToDelete] = useState(null)
  const [slotToConfirm, setSlotToConfirm] = useState(null)

  useEffect(() => {
    let active = true
    listUsers()
      .then((people) => {
        if (active) setProfessors(people.filter((person) => person.role === 'PROFESSOR'))
      })
      .catch((err) => {
        if (active) setPageError(err.message)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const params = {
      from: filter.from || undefined,
      to: filter.to || undefined,
      professorIds: filter.professorIds.length ? filter.professorIds.join(',') : undefined,
      onlyCompatible: filter.onlyCompatible || undefined,
    }
    listSlots(params)
      .then((items) => {
        if (!active) return
        setSlots(items)
        setPageError('')
      })
      .catch((err) => {
        if (active) setPageError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [filter, reloadKey])

  const filtered = filter !== EMPTY_FILTER
  const counts = Object.keys(MATCH).map((key) => ({
    key,
    total: slots.filter((slot) => slot.matchStatus === key).length,
  }))

  function reload() {
    setReloadKey((current) => current + 1)
  }

  function openGenerator() {
    setGeneratorKey((current) => current + 1)
    setGeneratorOpen(true)
  }

  function handleCreated(count) {
    setGeneratorOpen(false)
    toaster.create({
      type: 'success',
      title: `${count} ${count === 1 ? 'horário criado' : 'horários criados'}`,
      description: 'Os professores já podem responder.',
    })
    reload()
  }

  async function handleDelete() {
    setSaving(true)
    try {
      await deleteSlot(slotToDelete.id)
      toaster.create({ type: 'success', title: 'Horário excluído' })
      reload()
    } catch (err) {
      toaster.create({ type: 'error', title: 'Não foi possível excluir', description: err.message })
    } finally {
      setSaving(false)
      setSlotToDelete(null)
    }
  }

  function openBoard(slot) {
    setSlotToConfirm(null)
    setDraftError('')
    setDraft(newDraft({
      start: new Date(slot.start),
      end: new Date(slot.end),
      userIds: slot.professors.map((professor) => professor.id),
      slotId: slot.id,
      slotLabel: `${formatDay(slot.start)} · ${formatRange(slot.start, slot.end)}`,
    }))
  }

  function handleCreateBoard(slot) {
    if (slot.matchStatus === 'COMPATIBLE') openBoard(slot)
    else setSlotToConfirm(slot)
  }

  async function handleSubmitBoard(event) {
    event.preventDefault()
    const problem = validateDraft(draft)
    if (problem) {
      setDraftError(problem)
      return
    }

    setSaving(true)
    try {
      await createAppointment(toPayload(draft))
      setDraft(null)
      toaster.create({ type: 'success', title: 'Banca criada', description: 'Os professores já podem confirmar presença.' })
      reload()
    } catch (err) {
      setDraftError(err.message || 'Não foi possível criar a banca')
    } finally {
      setSaving(false)
    }
  }

  let content
  if (loading) {
    content = <LoadingList rows={4} height="24" />
  } else if (slots.length === 0 && !filtered) {
    content = (
      <EmptyMessage
        icon={<CalendarCheckIcon />}
        title="Nenhum horário proposto"
        description="Crie horários para os professores dizerem quando podem. Depois é só escolher um horário verde e criar a banca."
      >
        <Button colorPalette="blue" onClick={openGenerator}>
          <PlusIcon /> Novos horários
        </Button>
      </EmptyMessage>
    )
  } else if (slots.length === 0) {
    content = (
      <EmptyMessage
        icon={<CalendarCheckIcon />}
        title={filter.onlyCompatible ? 'Nenhum horário atende a todos' : 'Nenhum horário com esses filtros'}
        description={filter.onlyCompatible ? 'Desligue "Somente compatíveis" para ver os que ainda aguardam resposta.' : undefined}
      >
        <Button variant="outline" onClick={() => setFilter(EMPTY_FILTER)}>
          Limpar filtros
        </Button>
      </EmptyMessage>
    )
  } else {
    content = (
      <Stack gap="8">
        {groupByDay(slots).map((group) => (
          <Stack key={group.key} gap="3" as="section">
            <Heading as="h2" size="sm">
              {formatLongDay(group.items[0].start)}
            </Heading>
            {group.items.map((slot) => (
              <SlotCard key={slot.id} slot={slot} onCreateBoard={handleCreateBoard} onDelete={setSlotToDelete} />
            ))}
          </Stack>
        ))}
      </Stack>
    )
  }

  return (
    <Stack gap="6">
      <PageHeader
        title="Disponibilidade"
        description="Proponha horários, veja em quais todos os professores podem e transforme um horário compatível em banca."
        actions={
          <Button colorPalette="blue" onClick={openGenerator}>
            <PlusIcon /> Novos horários
          </Button>
        }
      />

      <FilterPanel
        professors={professors}
        filter={filter}
        toggleKey="onlyCompatible"
        toggleLabel="Somente compatíveis"
        professorsHint="Sem seleção, cada horário considera todos os professores convidados para ele."
        onChange={(patch) => setFilter((current) => ({ ...current, ...patch }))}
        onClear={() => setFilter(EMPTY_FILTER)}
      />

      {pageError ? (
        <Alert.Root status="error" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>{pageError}</Alert.Title>
        </Alert.Root>
      ) : null}

      {!loading && slots.length ? (
        <HStack gap="3" wrap="wrap" aria-label="Resumo">
          {counts.map((item) => (
            <StatusBadge key={item.key} meta={MATCH[item.key]} size="md">
              {item.total} {item.total === 1 ? SUMMARY_LABEL[item.key][0] : SUMMARY_LABEL[item.key][1]}
            </StatusBadge>
          ))}
        </HStack>
      ) : null}

      {content}

      <SlotGeneratorDialog
        key={generatorKey}
        open={generatorOpen}
        professors={professors}
        onOpenChange={setGeneratorOpen}
        onCreated={handleCreated}
      />

      <AppointmentDialog
        open={Boolean(draft)}
        draft={draft}
        error={draftError}
        users={professors}
        saving={saving}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDraft(null)
        }}
        onDraftChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
        onSubmit={handleSubmitBoard}
      />

      <ConfirmDialog
        open={Boolean(slotToConfirm)}
        title="Criar banca mesmo assim?"
        description="Nem todos os professores confirmaram disponibilidade neste horário. Eles ainda vão precisar confirmar presença na banca."
        confirmLabel="Criar mesmo assim"
        colorPalette="blue"
        onConfirm={() => openBoard(slotToConfirm)}
        onCancel={() => setSlotToConfirm(null)}
      />

      <ConfirmDialog
        open={Boolean(slotToDelete)}
        title="Excluir este horário?"
        description={
          slotToDelete?.appointmentIds.length
            ? 'As respostas dos professores serão apagadas. A banca criada a partir dele continua existindo.'
            : 'As respostas dos professores serão apagadas. Isso não pode ser desfeito.'
        }
        confirmLabel="Excluir horário"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setSlotToDelete(null)}
      />
    </Stack>
  )
}
