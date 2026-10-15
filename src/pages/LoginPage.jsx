import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  Field,
  Heading,
  Input,
  Stack,
  Text,
} from '@chakra-ui/react'
import { login } from '@/api/auth'
import { isAuthenticated, saveSession } from '@/auth/session'
import { PublicCalendar } from '@/components/PublicCalendar'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const success = location.state?.message || ''
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated()) {
    return <Navigate to="/calendario" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await login(username, password)
      saveSession({
        username: data.username,
        role: data.role,
        password,
      })
      navigate('/calendario', { replace: true })
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Falha ao conectar com o servidor')
      } else {
        setError(err.message || 'Usuário ou senha inválidos')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box minH="100svh" display="flex" flexDirection={{ base: 'column', md: 'row' }}>
      <Box flex="1" p="6" minH={{ base: '70svh', md: '100svh' }} display="flex" flexDirection="column">
        <Heading size="lg" mb="4">Agenda</Heading>
        <Text fontSize="sm" color="gray.600" mb="4">
          Horários confirmados por todos os participantes.
        </Text>
        <Box flex="1" minH="0">
          <PublicCalendar />
        </Box>
      </Box>

      <Box
        w={{ base: '100%', md: '420px' }}
        display="grid"
        placeItems="center"
        px="6"
        py="8"
        borderTopWidth={{ base: '1px', md: '0' }}
        borderLeftWidth={{ md: '1px' }}
        borderColor="gray.200"
      >
      <Box as="form" w="100%" maxW="360px" onSubmit={handleSubmit}>
        <Stack gap="4">
          <Heading size="2xl">Login</Heading>

          <Field.Root required>
            <Field.Label>Usuário</Field.Label>
            <Input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="admin"
              autoComplete="username"
            />
          </Field.Root>

          <Field.Root required>
            <Field.Label>Senha</Field.Label>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </Field.Root>

          {success && !error ? (
            <Text color="green.600" fontSize="sm">
              {success}
            </Text>
          ) : null}

          {error ? (
            <Text color="red.500" fontSize="sm">
              {error}
            </Text>
          ) : null}

          <Button
            type="submit"
            colorPalette="blue"
            size="lg"
            mt="2"
            loading={loading}
          >
            Entrar
          </Button>

          <Text fontSize="sm" textAlign="center">
            Não tem conta?{' '}
            <Text
              as="span"
              color="blue.500"
              cursor="pointer"
              onClick={() => navigate('/cadastro')}
            >
              Cadastre-se
            </Text>
          </Text>
        </Stack>
      </Box>
      </Box>
    </Box>
  )
}
