import {
  Button,
  CloseButton,
  Dialog,
  Field,
  Input,
  Portal,
  Stack,
  Text,
} from '@chakra-ui/react'

const STATUS_LABEL = {
  PENDING: 'Pendente',
  ACCEPTED: 'Aceito',
  DECLINED: 'Recusado',
}

function formatWhen(value) {
  if (!value) return ''
  const date = new Date(value)
  return date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function AppointmentDialog({
  open,
  draft,
  error,
  users,
  mode,
  onOpenChange,
  onDraftChange,
  onToggleUser,
  onSubmit,
  onDelete,
  onRespond,
}) {
  const isEditing = Boolean(draft?.id)
  const myStatus = draft?.participants?.[0]?.status
  const accepted = myStatus === 'ACCEPTED'

  return (
    <Dialog.Root open={open} onOpenChange={(details) => onOpenChange(details.open)}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            {mode === 'respond' ? (
              <>
                <Dialog.Header>
                  <Dialog.Title>{draft?.title}</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <Stack gap="3">
                    <Text>Início: {formatWhen(draft?.start)}</Text>
                    <Text>Fim: {formatWhen(draft?.end)}</Text>
                    <Text>Resposta: {STATUS_LABEL[myStatus] || 'Pendente'}</Text>
                    {error ? (
                      <Text color="red.500" fontSize="sm">
                        {error}
                      </Text>
                    ) : null}
                  </Stack>
                </Dialog.Body>
                <Dialog.Footer>
                  <Stack direction="row" justify="flex-end" w="100%">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                      Fechar
                    </Button>
                    {accepted ? null : (
                      <>
                        <Button type="button" colorPalette="red" variant="outline" onClick={() => onRespond('DECLINED')}>
                          Recusar
                        </Button>
                        <Button type="button" colorPalette="green" onClick={() => onRespond('ACCEPTED')}>
                          Aceitar
                        </Button>
                      </>
                    )}
                  </Stack>
                </Dialog.Footer>
              </>
            ) : (
              <form onSubmit={onSubmit}>
                <Dialog.Header>
                  <Dialog.Title>
                    {isEditing ? 'Editar agendamento' : 'Novo agendamento'}
                  </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <Stack gap="4">
                    <Field.Root required>
                      <Field.Label>Título</Field.Label>
                      <Input
                        value={draft?.title ?? ''}
                        onChange={(event) => onDraftChange({ title: event.target.value })}
                        placeholder="Banca de TCC"
                        autoFocus
                      />
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Aluno</Field.Label>
                      <Input
                        value={draft?.studentName ?? ''}
                        onChange={(event) => onDraftChange({ studentName: event.target.value })}
                        placeholder="Nome do aluno"
                      />
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Início</Field.Label>
                      <Input
                        type="datetime-local"
                        value={draft?.start ?? ''}
                        onChange={(event) => onDraftChange({ start: event.target.value })}
                      />
                    </Field.Root>
                    <Field.Root required>
                      <Field.Label>Fim</Field.Label>
                      <Input
                        type="datetime-local"
                        value={draft?.end ?? ''}
                        onChange={(event) => onDraftChange({ end: event.target.value })}
                      />
                    </Field.Root>
                    <Stack gap="2">
                      <Text fontWeight="medium">Professores da banca</Text>
                      {users.length === 0 ? (
                        <Text fontSize="sm" color="gray.600">
                          Nenhum outro usuário cadastrado
                        </Text>
                      ) : (
                        users.map((user) => {
                          const status = draft?.participants?.find((item) => item.userId === user.id)?.status
                          return (
                            <label key={user.id} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <input
                                type="checkbox"
                                checked={draft?.userIds?.includes(user.id) ?? false}
                                onChange={() => onToggleUser(user.id)}
                              />
                              <span>
                                {user.name}
                                {status ? ` (${STATUS_LABEL[status]})` : ''}
                              </span>
                            </label>
                          )
                        })
                      )}
                    </Stack>
                    {error ? (
                      <Text color="red.500" fontSize="sm">
                        {error}
                      </Text>
                    ) : null}
                  </Stack>
                </Dialog.Body>
                <Dialog.Footer>
                  <Stack direction="row" justify="space-between" w="100%">
                    {isEditing ? (
                      <Button type="button" variant="outline" colorPalette="red" onClick={onDelete}>
                        Excluir
                      </Button>
                    ) : (
                      <span />
                    )}
                    <Stack direction="row">
                      <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit" colorPalette="blue">
                        Salvar
                      </Button>
                    </Stack>
                  </Stack>
                </Dialog.Footer>
              </form>
            )}
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
