import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  CloseButton,
  Dialog,
  Field,
  HStack,
  Input,
  NativeSelect,
  Portal,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import { StatusBadge } from '@/components/ui/common'
import { TrashIcon } from '@/components/ui/icons'
import { OVERALL, RESPONSE } from '@/constants/status'
import { MAX_PROFESSORS, MIN_PROFESSORS, sizeError } from '@/utils/board'

function PersonSelect({ value, onChange, users, placeholder, exclude }) {
  return (
    <NativeSelect.Root>
      <NativeSelect.Field value={value} onChange={(event) => onChange(event.target.value ? Number(event.target.value) : '')}>
        <option value="">{placeholder}</option>
        {users
          .filter((user) => user.id !== exclude)
          .map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  )
}

// Formulário de banca do ADMIN: criar (Bancas ou cruzamento) e editar.
export function AppointmentDialog({
  open,
  draft,
  error,
  users,
  saving = false,
  onOpenChange,
  onDraftChange,
  onSubmit,
  onDelete,
}) {
  if (!draft) return null

  const isEditing = Boolean(draft.id)
  const timeChanged = isEditing && (draft.start !== draft.originalStart || draft.end !== draft.originalEnd)
  const count = draft.userIds.length
  const countError = sizeError(count)
  const locked = [draft.advisorId, draft.coAdvisorId].filter(Boolean)

  // Escolher orientador/coorientador já coloca a pessoa na banca (RN28).
  function chooseAdvisor(field, userId) {
    const userIds = userId && !draft.userIds.includes(userId) ? [...draft.userIds, userId] : draft.userIds
    onDraftChange({ [field]: userId, userIds })
  }

  function toggleUser(userId) {
    if (locked.includes(userId)) return
    const userIds = draft.userIds.includes(userId)
      ? draft.userIds.filter((id) => id !== userId)
      : [...draft.userIds, userId]
    onDraftChange({ userIds })
  }

  return (
    <Dialog.Root open={open} onOpenChange={(details) => onOpenChange(details.open)} size="lg" scrollBehavior="inside">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content as="form" onSubmit={onSubmit} noValidate>
            <Dialog.Header>
              <Stack gap="2">
                <Dialog.Title>{isEditing ? 'Editar banca' : 'Nova banca'}</Dialog.Title>
                {isEditing && draft.overallStatus ? (
                  <HStack gap="2" wrap="wrap">
                    <StatusBadge meta={OVERALL[draft.overallStatus]} />
                    <Text fontSize="sm" color="fg.muted">{OVERALL[draft.overallStatus].description}</Text>
                  </HStack>
                ) : null}
              </Stack>
            </Dialog.Header>

            <Dialog.Body>
              <Stack gap="5">
                {draft.slotLabel ? (
                  <Alert.Root status="info" borderRadius="lg">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>Criada a partir do horário proposto {draft.slotLabel}</Alert.Title>
                      <Alert.Description>Você pode encurtar a banca, desde que ela caiba nesse intervalo.</Alert.Description>
                    </Alert.Content>
                  </Alert.Root>
                ) : null}

                <Field.Root required>
                  <Field.Label>
                    Título do trabalho <Field.RequiredIndicator />
                  </Field.Label>
                  <Input
                    value={draft.title}
                    onChange={(event) => onDraftChange({ title: event.target.value })}
                    placeholder="Ex.: Aplicativo de caronas universitárias"
                    maxLength={150}
                    autoFocus
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>
                    Tema do TCC <Field.RequiredIndicator />
                  </Field.Label>
                  <Input
                    value={draft.theme}
                    onChange={(event) => onDraftChange({ theme: event.target.value })}
                    placeholder="Ex.: Mobilidade urbana"
                    maxLength={150}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>
                    Aluno <Field.RequiredIndicator />
                  </Field.Label>
                  <Input
                    value={draft.studentName}
                    onChange={(event) => onDraftChange({ studentName: event.target.value })}
                    placeholder="Nome completo do aluno"
                    maxLength={100}
                  />
                </Field.Root>

                <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
                  <Field.Root required>
                    <Field.Label>
                      Orientador <Field.RequiredIndicator />
                    </Field.Label>
                    <PersonSelect
                      value={draft.advisorId}
                      onChange={(value) => chooseAdvisor('advisorId', value)}
                      users={users}
                      placeholder="Escolha o orientador"
                      exclude={draft.coAdvisorId}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Coorientador</Field.Label>
                    <PersonSelect
                      value={draft.coAdvisorId}
                      onChange={(value) => chooseAdvisor('coAdvisorId', value)}
                      users={users}
                      placeholder="Nenhum"
                      exclude={draft.advisorId}
                    />
                  </Field.Root>
                </SimpleGrid>

                <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
                  <Field.Root required>
                    <Field.Label>
                      Início <Field.RequiredIndicator />
                    </Field.Label>
                    <Input type="datetime-local" value={draft.start} onChange={(event) => onDraftChange({ start: event.target.value })} />
                  </Field.Root>
                  <Field.Root required>
                    <Field.Label>
                      Fim <Field.RequiredIndicator />
                    </Field.Label>
                    <Input type="datetime-local" value={draft.end} onChange={(event) => onDraftChange({ end: event.target.value })} />
                  </Field.Root>
                </SimpleGrid>

                {timeChanged ? (
                  <Alert.Root status="warning" borderRadius="lg">
                    <Alert.Indicator />
                    <Alert.Title>Ao mudar o horário, todos os professores voltam para Pendente.</Alert.Title>
                  </Alert.Root>
                ) : null}

                <Stack gap="2">
                  <HStack justify="space-between">
                    <Text fontWeight="medium" fontSize="sm">Professores da banca</Text>
                    <Text fontSize="sm" fontWeight="medium" color={countError ? 'red.600' : 'green.700'}>
                      {count} de {MIN_PROFESSORS} a {MAX_PROFESSORS}
                    </Text>
                  </HStack>
                  {users.length === 0 ? (
                    <Text fontSize="sm" color="fg.muted">Nenhum professor cadastrado ainda.</Text>
                  ) : (
                    <Box borderWidth="1px" borderColor={countError ? 'red.300' : 'border'} borderRadius="lg" maxH="260px" overflowY="auto">
                      {users.map((user, index) => {
                        const status = draft.participants.find((item) => item.userId === user.id)?.status
                        const role = user.id === draft.advisorId ? 'Orientador' : user.id === draft.coAdvisorId ? 'Coorientador' : ''
                        return (
                          <HStack
                            key={user.id}
                            justify="space-between"
                            px="3"
                            py="2.5"
                            borderTopWidth={index ? '1px' : '0'}
                            borderColor="border"
                          >
                            <HStack gap="2">
                              <Checkbox.Root
                                checked={draft.userIds.includes(user.id)}
                                disabled={Boolean(role)}
                                onCheckedChange={() => toggleUser(user.id)}
                              >
                                <Checkbox.HiddenInput />
                                <Checkbox.Control />
                                <Checkbox.Label>{user.name}</Checkbox.Label>
                              </Checkbox.Root>
                              {role ? <Badge colorPalette="blue" variant="subtle">{role}</Badge> : null}
                            </HStack>
                            {status ? <StatusBadge meta={RESPONSE[status]} /> : null}
                          </HStack>
                        )
                      })}
                    </Box>
                  )}
                  <Text fontSize="xs" color={countError ? 'red.600' : 'fg.muted'}>
                    {countError || 'Orientador e coorientador contam na banca e não podem ser desmarcados.'}
                  </Text>
                </Stack>

                {error ? (
                  <Alert.Root status="error" borderRadius="lg">
                    <Alert.Indicator />
                    <Alert.Title>{error}</Alert.Title>
                  </Alert.Root>
                ) : null}
              </Stack>
            </Dialog.Body>

            <Dialog.Footer justifyContent="space-between">
              {isEditing && onDelete ? (
                <Button type="button" variant="ghost" colorPalette="red" onClick={onDelete}>
                  <TrashIcon /> Excluir
                </Button>
              ) : (
                <span />
              )}
              <HStack>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancelar
                </Button>
                <Button type="submit" colorPalette="blue" loading={saving} disabled={Boolean(countError)}>
                  {isEditing ? 'Salvar alterações' : 'Criar banca'}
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
