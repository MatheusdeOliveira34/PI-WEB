import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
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

export function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated()) {
    return <Navigate to="/home" replace />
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
      navigate('/home', { replace: true })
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
    <Box minH="100svh" display="grid" placeItems="center" px="6">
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
        </Stack>
      </Box>
    </Box>
  )
}
