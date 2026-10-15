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
import { register } from '@/api/auth'
import { isAuthenticated } from '@/auth/session'

export function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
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
      await register({ name, email, password })
      navigate('/login', {
        replace: true,
        state: { message: 'Cadastro realizado. Entre com seu e-mail e senha.' },
      })
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Falha ao conectar com o servidor')
      } else {
        setError(err.message || 'Não foi possível cadastrar')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box minH="100svh" display="grid" placeItems="center" px="6">
      <Box as="form" w="100%" maxW="360px" onSubmit={handleSubmit}>
        <Stack gap="4">
          <Heading size="2xl">Cadastro</Heading>

          <Field.Root required>
            <Field.Label>Nome</Field.Label>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Seu nome"
              autoComplete="name"
            />
          </Field.Root>

          <Field.Root required>
            <Field.Label>E-mail</Field.Label>
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@email.com"
              autoComplete="email"
            />
          </Field.Root>

          <Field.Root required>
            <Field.Label>Senha</Field.Label>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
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
            Cadastrar
          </Button>

          <Text fontSize="sm" textAlign="center">
            Já tem conta?{' '}
            <Text
              as="span"
              color="blue.500"
              cursor="pointer"
              onClick={() => navigate('/login')}
            >
              Entrar
            </Text>
          </Text>
        </Stack>
      </Box>
    </Box>
  )
}
