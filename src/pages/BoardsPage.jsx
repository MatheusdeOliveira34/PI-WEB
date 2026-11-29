import { useEffect, useState } from 'react'
import { Alert, Badge, Box, Button, Flex, Heading, HStack, IconButton, Stack, Text } from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'
import { createAppointment, deleteAppointment, listAppointments, updateAppointment } from '@/api/appointments'
import { listUsers } from '@/api/users'
import { AppointmentDialog } from '@/components/AppointmentDialog'
import { FilterPanel } from '@/components/FilterPanel'
import { ConfirmDialog, EmptyMessage, LoadingList, PageHeader, Panel, StatusBadge } from '@/components/ui/common'
import { CalendarIcon, PlusIcon, TrashIcon } from '@/components/ui/icons'
import { toaster } from '@/components/ui/toast'
import { OVERALL, RESPONSE } from '@/constants/status'
import { draftFromBoard, newDraft, toPayload, validateDraft } from '@/utils/board'
import { formatLongDay, formatRange, groupByDay } from '@/utils/dates'

const EMPTY_FILTER = { professorIds: [], from: '', to: '', onlyConfirmed: false }

// [singular, plural] do resumo acima da lista
const SUMMARY_LABEL = {
  WAITING: ['aguardando', 'aguardando'],
  CONFIRMED: ['confirmada', 'confirmadas'],
  DECLINED: ['recusada', 'recusadas'],
}

function nextHour() {
  const start = new Date()
  start.setHours(start.getHours() + 1, 0, 0, 0)
  return { start, end: new Date(start.getTime() + 60 * 60 * 1000) }
}

function Detail({ label, children }) {
  return (
    <Text fontSize="sm">
      <Text as="span" color="fg.muted">{label}: </Text>
      {children}
    </Text>
  )
}

function BoardCard({ board, onEdit, onDelete }) {
  const overall = OVERALL[board.overallStatus] ?? OVERALL.WAITING

  return (
    <Panel borderLeftWidth="4px" borderLeftColor={`${overall.color}.500`}>
      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" gap="4">
        <Stack gap="3" minW="0">
          <HStack gap="3" wrap="wrap">
            <Text fontWeight="semibold" fontSize="lg">{formatRange(board.start, board.end)}</Text>
            <StatusBadge meta={overall} size="md" />
            {board.slotId ? <Badge colorPalette="blue" variant="subtle">Do horário proposto</Badge> : null}
          </HStack>

          <Stack gap="0.5">
            <Text fontWeight="semibold">{board.title}</Text>
            {board.theme ? <Text fontSize="sm" color="fg.muted">Tema: {board.theme}</Text> : null}
          </Stack>

          <Flex gap={{ base: '1', md: '5' }} direction={{ base: 'column', md: 'row' }} wrap="wrap">
            <Detail label="Aluno">{board.studentName}</Detail>
            <Detail label="Orientador">{board.advisor?.name ?? '—'}</Detail>
            {board.coAdvisor ? <Detail label="Coorientador">{board.coAdvisor.name}</Detail> : null}
          </Flex>

          <HStack gap="1.5" wrap="wrap">
            {board.participants.map((participant) => (
              <StatusBadge key={participant.userId} meta={RESPONSE[participant.status]}>
                {participant.name} · {RESPONSE[participant.status].label}
              </StatusBadge>
            ))}
          </HStack>
        </Stack>

        <HStack gap="2" align="flex-start" flexShrink="0">
          <Button size="sm" variant="outline" onClick={() => onEdit(board)}>
            Editar
          </Button>
          <IconButton size="sm" variant="ghost" colorPalette="red" aria-label="Excluir banca" onClick={() => onDelete(board)}>
            <TrashIcon />
          </IconButton>
        </HStack>
      </Flex>
    </Panel>
  )
}

// Bancas criadas pelo ADMIN, em cards agrupados por dia (RN34 a RN38).
export function BoardsPage() {
  const navigate = useNavigate()
  const [professors, setProfessors] = useState([])
  const [filter, setFilter] = useState(EMPTY_FILTER)
  const [boards, setBoards] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [draft, setDraft] = useState(null)
  const [draftError, setDraftError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)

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
      onlyConfirmed: filter.onlyConfirmed || undefined,
    }
    listAppointments(params)
      .then((items) => {
        if (!active) return
        setBoards(items)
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
  const counts = Object.keys(OVERALL).map((key) => ({
    key,
    total: boards.filter((board) => board.overallStatus === key).length,
  }))

  function reload() {
    setReloadKey((current) => current + 1)
  }

  function openNew() {
    setDraftError('')
    setDraft(newDraft(nextHour()))
  }

  function openEdit(board) {
    setDraftError('')
    setDraft(draftFromBoard(board))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = validateDraft(draft)
    if (problem) {
      setDraftError(problem)
      return
    }

    setSaving(true)
    try {
      const payload = toPayload(draft)
      if (draft.id) await updateAppointment(draft.id, payload)
      else await createAppointment(payload)
      toaster.create({
        type: 'success',
        title: draft.id ? 'Banca atualizada' : 'Banca criada',
        description: draft.id ? undefined : 'Os professores já podem confirmar presença.',
      })
      setDraft(null)
      reload()
    } catch (err) {
      setDraftError(err.message || 'Não foi possível salvar a banca')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setSaving(true)
    try {
      await deleteAppointment(toDelete.id)
      toaster.create({ type: 'success', title: 'Banca excluída' })
      setDraft(null)
      reload()
    } catch (err) {
      toaster.create({ type: 'error', title: 'Não foi possível excluir', description: err.message })
    } finally {
      setSaving(false)
      setToDelete(null)
    }
  }

  let content
  if (loading) {
    content = <LoadingList rows={4} height="28" />
  } else if (boards.length === 0 && !filtered) {
    content = (
      <EmptyMessage
        icon={<CalendarIcon />}
        title="Nenhuma banca a partir de hoje"
        description="As bancas nascem na tela de Disponibilidade, a partir de um horário em que todos podem. Você também pode marcar uma direto aqui."
      >
        <HStack>
          <Button variant="outline" onClick={() => navigate('/disponibilidade')}>
            Ir para Disponibilidade
          </Button>
          <Button colorPalette="blue" onClick={openNew}>
            <PlusIcon /> Nova banca
          </Button>
        </HStack>
      </EmptyMessage>
    )
  } else if (boards.length === 0) {
    content = (
      <EmptyMessage icon={<CalendarIcon />} title="Nenhuma banca com esses filtros">
        <Button variant="outline" onClick={() => setFilter(EMPTY_FILTER)}>
          Limpar filtros
        </Button>
      </EmptyMessage>
    )
  } else {
    content = (
      <Stack gap="8">
        {groupByDay(boards).map((group) => (
          <Stack key={group.key} gap="3" as="section">
            <Heading as="h2" size="sm">{formatLongDay(group.items[0].start)}</Heading>
            {group.items.map((board) => (
              <BoardCard key={board.id} board={board} onEdit={openEdit} onDelete={setToDelete} />
            ))}
          </Stack>
        ))}
      </Stack>
    )
  }

  return (
    <Stack gap="6">
      <PageHeader
        title="Bancas"
        description="Bancas marcadas, com o status de confirmação de cada professor. Quando todos confirmam, a banca vai para a agenda pública."
        actions={
          <Button colorPalette="blue" onClick={openNew}>
            <PlusIcon /> Nova banca
          </Button>
        }
      />

      <FilterPanel
        professors={professors}
        filter={filter}
        toggleKey="onlyConfirmed"
        toggleLabel="Somente confirmadas"
        professorsHint="Mostra as bancas que têm todos os professores selecionados."
        onChange={(patch) => setFilter((current) => ({ ...current, ...patch }))}
        onClear={() => setFilter(EMPTY_FILTER)}
      />

      {pageError ? (
        <Alert.Root status="error" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>{pageError}</Alert.Title>
        </Alert.Root>
      ) : null}

      {!loading && boards.length ? (
        <HStack gap="3" wrap="wrap" aria-label="Resumo">
          {counts.map((item) => (
            <StatusBadge key={item.key} meta={OVERALL[item.key]} size="md">
              {item.total} {item.total === 1 ? SUMMARY_LABEL[item.key][0] : SUMMARY_LABEL[item.key][1]}
            </StatusBadge>
          ))}
        </HStack>
      ) : null}

      <Box>{content}</Box>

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
        onSubmit={handleSubmit}
        onDelete={() => setToDelete(draft)}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Excluir esta banca?"
        description="A banca e as respostas dos professores serão apagadas. Isso não pode ser desfeito."
        confirmLabel="Excluir banca"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </Stack>
  )
}
