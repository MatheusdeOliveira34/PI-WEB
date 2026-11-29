import { useEffect, useState } from 'react'
import { Alert, Avatar, Badge, HStack, Input, InputGroup, Stack, Table, Text } from '@chakra-ui/react'
import { listUsers } from '@/api/users'
import { EmptyMessage, LoadingList, PageHeader, Panel } from '@/components/ui/common'
import { SearchIcon, UsersIcon } from '@/components/ui/icons'

// Lista de contas (só leitura). Professores entram pelo cadastro público.
export function UsersPage() {
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listUsers()
      .then((items) => {
        if (active) setUsers([...items].sort((a, b) => a.name.localeCompare(b.name)))
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const text = query.trim().toLowerCase()
  const visible = users.filter((user) => !text || `${user.name} ${user.email}`.toLowerCase().includes(text))
  const professors = users.filter((user) => user.role === 'PROFESSOR').length

  let content
  if (loading) {
    content = <LoadingList rows={5} height="12" />
  } else if (visible.length === 0) {
    content = (
      <EmptyMessage
        icon={<UsersIcon />}
        title={text ? 'Ninguém encontrado' : 'Nenhum usuário cadastrado'}
        description={text ? 'Tente outro nome ou e-mail.' : 'Professores aparecem aqui depois de criar a conta.'}
      />
    )
  } else {
    content = (
      <Panel p="0" overflowX="auto">
        <Table.Root size="md" interactive>
          <Table.Header>
            <Table.Row bg="bg.subtle">
              <Table.ColumnHeader>Nome</Table.ColumnHeader>
              <Table.ColumnHeader>E-mail</Table.ColumnHeader>
              <Table.ColumnHeader>Papel</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {visible.map((user) => (
              <Table.Row key={user.id}>
                <Table.Cell>
                  <HStack gap="3">
                    <Avatar.Root size="xs" colorPalette="blue">
                      <Avatar.Fallback name={user.name} />
                    </Avatar.Root>
                    <Text fontWeight="medium">{user.name}</Text>
                  </HStack>
                </Table.Cell>
                <Table.Cell color="fg.muted">{user.email}</Table.Cell>
                <Table.Cell>
                  <Badge colorPalette={user.role === 'ADMIN' ? 'purple' : 'gray'} variant="subtle">
                    {user.role === 'ADMIN' ? 'Administrador' : 'Professor'}
                  </Badge>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Panel>
    )
  }

  return (
    <Stack gap="6">
      <PageHeader
        title="Usuários"
        description={loading ? 'Contas cadastradas no sistema.' : `${professors} ${professors === 1 ? 'professor cadastrado' : 'professores cadastrados'}.`}
      />

      {error ? (
        <Alert.Root status="error" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>{error}</Alert.Title>
        </Alert.Root>
      ) : null}

      <InputGroup startElement={<SearchIcon />} maxW={{ md: '360px' }}>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome ou e-mail"
          aria-label="Buscar usuários"
          bg="bg"
        />
      </InputGroup>

      {content}
    </Stack>
  )
}
