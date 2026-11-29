import { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CloseButton,
  Dialog,
  Field,
  Heading,
  HStack,
  Input,
  Portal,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import { createSlots } from '@/api/availability'
import { XIcon } from '@/components/ui/icons'
import { formatDay, formatRange, toApiDate } from '@/utils/dates'

const WEEKDAYS = [
  { value: 1, label: 'Seg' },
  { value: 2, label: 'Ter' },
  { value: 3, label: 'Qua' },
  { value: 4, label: 'Qui' },
  { value: 5, label: 'Sex' },
  { value: 6, label: 'Sáb' },
  { value: 0, label: 'Dom' },
]

const MAX_SLOTS = 200

function atTime(day, time) {
  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date(day)
  date.setHours(hours, minutes, 0, 0)
  return date
}

function formError(form) {
  if (form.from && form.to && form.to < form.from) return 'A data final precisa ser depois da inicial.'
  if (form.windowEnd <= form.windowStart) return 'O fim da janela precisa ser depois do início.'
  if (Number(form.duration) <= 0) return 'Informe a duração em minutos.'
  return ''
}

// Cada dia escolhido, dentro da janela, em blocos da duração informada. Só horários futuros.
function generate(form) {
  const result = []
  const minutes = Number(form.duration)
  if (!form.from || !form.to || formError(form)) return result

  const now = new Date()
  const day = new Date(`${form.from}T00:00`)
  const last = new Date(`${form.to}T00:00`)
  while (day <= last && result.length < MAX_SLOTS) {
    if (form.weekdays.includes(day.getDay())) {
      let start = atTime(day, form.windowStart)
      const limit = atTime(day, form.windowEnd)
      while (start.getTime() + minutes * 60000 <= limit.getTime() && result.length < MAX_SLOTS) {
        const end = new Date(start.getTime() + minutes * 60000)
        if (start > now) {
          result.push({ key: start.toISOString(), start, end })
        }
        start = end
      }
    }
    day.setDate(day.getDate() + 1)
  }
  return result
}

function groupPreview(items) {
  const groups = []
  for (const item of items) {
    const key = item.start.toDateString()
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.items.push(item)
    else groups.push({ key, items: [item] })
  }
  return groups
}

function toggle(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

function StepTitle({ number, children }) {
  return (
    <HStack gap="2">
      <Box
        w="6"
        h="6"
        borderRadius="full"
        bg="blue.600"
        color="white"
        fontSize="xs"
        fontWeight="semibold"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        {number}
      </Box>
      <Heading as="h3" size="sm">
        {children}
      </Heading>
    </HStack>
  )
}

export function SlotGeneratorDialog({ open, professors, onOpenChange, onCreated }) {
  const [form, setForm] = useState({
    from: '',
    to: '',
    weekdays: [1, 2, 3, 4, 5],
    windowStart: '08:00',
    windowEnd: '12:00',
    duration: '60',
  })
  const [excluded, setExcluded] = useState([])
  const [professorIds, setProfessorIds] = useState(() => professors.map((professor) => professor.id))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const generated = useMemo(() => generate(form), [form])
  const chosen = generated.filter((item) => !excluded.includes(item.key))
  const validation = formError(form)

  function change(patch) {
    setForm((current) => ({ ...current, ...patch }))
  }

  async function handleSave() {
    setError('')
    setSaving(true)
    try {
      const created = await createSlots({
        professorIds,
        intervals: chosen.map((item) => ({ start: toApiDate(item.start), end: toApiDate(item.end) })),
      })
      onCreated(created.length)
    } catch (err) {
      setError(err.message || 'Não foi possível criar os horários')
    } finally {
      setSaving(false)
    }
  }

  const canSave = chosen.length > 0 && professorIds.length > 0

  return (
    <Dialog.Root open={open} onOpenChange={(details) => onOpenChange(details.open)} size="lg" scrollBehavior="inside">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Stack gap="1">
                <Dialog.Title>Novos horários</Dialog.Title>
                <Text fontSize="sm" color="fg.muted">
                  Os professores escolhidos recebem os horários e respondem se estão disponíveis.
                </Text>
              </Stack>
            </Dialog.Header>

            <Dialog.Body>
              <Stack gap="7">
                <Stack gap="3">
                  <StepTitle number="1">Período</StepTitle>
                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
                    <Field.Root required>
                      <Field.Label>De</Field.Label>
                      <Input type="date" value={form.from} onChange={(event) => change({ from: event.target.value })} />
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Até</Field.Label>
                      <Input type="date" value={form.to} onChange={(event) => change({ to: event.target.value })} />
                    </Field.Root>
                  </SimpleGrid>
                  <HStack gap="1.5" wrap="wrap" role="group" aria-label="Dias da semana">
                    {WEEKDAYS.map((weekday) => {
                      const active = form.weekdays.includes(weekday.value)
                      return (
                        <Button
                          key={weekday.value}
                          size="sm"
                          variant={active ? 'solid' : 'outline'}
                          colorPalette={active ? 'blue' : 'gray'}
                          aria-pressed={active}
                          onClick={() => change({ weekdays: toggle(form.weekdays, weekday.value) })}
                        >
                          {weekday.label}
                        </Button>
                      )
                    })}
                  </HStack>
                </Stack>

                <Stack gap="3">
                  <StepTitle number="2">Horários do dia</StepTitle>
                  <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
                    <Field.Root>
                      <Field.Label>Das</Field.Label>
                      <Input type="time" value={form.windowStart} onChange={(event) => change({ windowStart: event.target.value })} />
                    </Field.Root>
                    <Field.Root>
                      <Field.Label>Até</Field.Label>
                      <Input type="time" value={form.windowEnd} onChange={(event) => change({ windowEnd: event.target.value })} />
                    </Field.Root>
                    <Field.Root>
                      <Field.Label>Duração (min)</Field.Label>
                      <Input type="number" min="15" step="15" value={form.duration} onChange={(event) => change({ duration: event.target.value })} />
                    </Field.Root>
                  </SimpleGrid>
                  {validation ? <Text fontSize="sm" color="red.600">{validation}</Text> : null}
                </Stack>

                <Stack gap="3">
                  <HStack justify="space-between">
                    <StepTitle number="3">Professores convidados</StepTitle>
                    <HStack gap="1">
                      <Button size="xs" variant="ghost" onClick={() => setProfessorIds(professors.map((item) => item.id))}>
                        Todos
                      </Button>
                      <Button size="xs" variant="ghost" onClick={() => setProfessorIds([])}>
                        Nenhum
                      </Button>
                    </HStack>
                  </HStack>
                  {professors.length === 0 ? (
                    <Text fontSize="sm" color="fg.muted">Nenhum professor cadastrado ainda.</Text>
                  ) : (
                    <SimpleGrid columns={{ base: 1, sm: 2 }} gap="2">
                      {professors.map((professor) => (
                        <Checkbox.Root
                          key={professor.id}
                          checked={professorIds.includes(professor.id)}
                          onCheckedChange={() => setProfessorIds((current) => toggle(current, professor.id))}
                        >
                          <Checkbox.HiddenInput />
                          <Checkbox.Control />
                          <Checkbox.Label>{professor.name}</Checkbox.Label>
                        </Checkbox.Root>
                      ))}
                    </SimpleGrid>
                  )}
                </Stack>

                <Stack gap="3">
                  <HStack justify="space-between">
                    <StepTitle number="4">Prévia</StepTitle>
                    {excluded.length ? (
                      <Button size="xs" variant="ghost" onClick={() => setExcluded([])}>
                        Restaurar removidos
                      </Button>
                    ) : null}
                  </HStack>
                  {generated.length === 0 ? (
                    <Text fontSize="sm" color="fg.muted">
                      {form.from && form.to
                        ? 'Nenhum horário futuro com esses dados.'
                        : 'Escolha o período para ver os horários que serão criados.'}
                    </Text>
                  ) : (
                    <Stack gap="3" bg="bg.subtle" borderRadius="lg" p="3">
                      {groupPreview(generated).map((group) => (
                        <Stack key={group.key} gap="1.5">
                          <Text fontSize="sm" fontWeight="medium">
                            {formatDay(group.items[0].start)}
                          </Text>
                          <HStack gap="1.5" wrap="wrap">
                            {group.items.map((item) => {
                              const removed = excluded.includes(item.key)
                              return (
                                <Button
                                  key={item.key}
                                  size="xs"
                                  variant={removed ? 'ghost' : 'outline'}
                                  bg={removed ? 'transparent' : 'bg'}
                                  textDecoration={removed ? 'line-through' : 'none'}
                                  color={removed ? 'fg.subtle' : 'fg'}
                                  aria-label={`${removed ? 'Incluir' : 'Remover'} ${formatRange(item.start, item.end)}`}
                                  onClick={() => setExcluded((current) => toggle(current, item.key))}
                                >
                                  {formatRange(item.start, item.end)}
                                  {removed ? null : <XIcon boxSize="3" />}
                                </Button>
                              )
                            })}
                          </HStack>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Stack>

                {error ? (
                  <Alert.Root status="error" borderRadius="lg">
                    <Alert.Indicator />
                    <Alert.Title>{error}</Alert.Title>
                  </Alert.Root>
                ) : null}
              </Stack>
            </Dialog.Body>

            <Dialog.Footer justifyContent="space-between" flexWrap="wrap" gap="3">
              <Text fontSize="sm" color="fg.muted">
                {chosen.length} {chosen.length === 1 ? 'horário' : 'horários'} · {professorIds.length}{' '}
                {professorIds.length === 1 ? 'professor' : 'professores'}
              </Text>
              <HStack>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancelar
                </Button>
                <Button type="button" colorPalette="blue" loading={saving} disabled={!canSave} onClick={handleSave}>
                  Criar {chosen.length || ''} {chosen.length === 1 ? 'horário' : 'horários'}
                </Button>
              </HStack>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
