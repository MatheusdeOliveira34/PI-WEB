import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Field, Input } from '@chakra-ui/react'
import { login } from '@/api/auth'
import { homePath, isAuthenticated, saveSession } from '@/auth/session'
import { AuthCard, PasswordInput } from '@/components/AuthCard'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const success = location.state?.message || ''
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated()) {
    return <Navigate to={homePath()} replace />
  }

  const emailError = touched && !email.trim() ? 'Informe o e-mail' : ''
  const passwordError = touched && !password ? 'Informe a senha' : ''

  async function handleSubmit(event) {
    event.preventDefault()
    setTouched(true)
    setError('')
    if (!email.trim() || !password) return

    setLoading(true)
    try {
      const data = await login(email.trim(), password)
      saveSession({ username: data.username, role: data.role, password })
      navigate(homePath(), { replace: true })
    } catch (err) {
      setError(err.message || 'E-mail ou senha inválidos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Entrar"
      description="Acesse com o e-mail e a senha que você cadastrou."
      onSubmit={handleSubmit}
      footer={
        <>
          Ainda não tem conta?{' '}
          <Link to="/cadastro" style={{ color: 'var(--chakra-colors-blue-600)', fontWeight: 500 }}>
            Criar conta
          </Link>
        </>
      }
    >
      {success && !error ? (
        <Alert.Root status="success" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>{success}</Alert.Title>
        </Alert.Root>
      ) : null}

      {error ? (
        <Alert.Root status="error" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>{error}</Alert.Title>
        </Alert.Root>
      ) : null}

      <Field.Root required invalid={Boolean(emailError)}>
        <Field.Label>
          E-mail <Field.RequiredIndicator />
        </Field.Label>
        <Input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="voce@email.com"
          autoComplete="username"
          autoFocus={!email}
        />
        <Field.ErrorText>{emailError}</Field.ErrorText>
      </Field.Root>

      <Field.Root required invalid={Boolean(passwordError)}>
        <Field.Label>
          Senha <Field.RequiredIndicator />
        </Field.Label>
        <PasswordInput
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
        />
        <Field.ErrorText>{passwordError}</Field.ErrorText>
      </Field.Root>

      <Button type="submit" colorPalette="blue" size="lg" w="100%" loading={loading} loadingText="Entrando">
        Entrar
      </Button>
    </AuthCard>
  )
}
