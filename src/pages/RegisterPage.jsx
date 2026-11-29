import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Alert, Button, Field, Input } from '@chakra-ui/react'
import { register } from '@/api/auth'
import { homePath, isAuthenticated } from '@/auth/session'
import { AuthCard, PasswordInput } from '@/components/AuthCard'

export function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated()) {
    return <Navigate to={homePath()} replace />
  }

  function change(patch) {
    setForm((current) => ({ ...current, ...patch }))
  }

  const errors = {
    name: touched && !form.name.trim() ? 'Informe seu nome' : '',
    email: touched && !form.email.trim() ? 'Informe o e-mail' : '',
    password: touched && !form.password ? 'Informe uma senha' : '',
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setTouched(true)
    setError('')
    if (!form.name.trim() || !form.email.trim() || !form.password) return

    setLoading(true)
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      navigate('/login', {
        replace: true,
        state: { message: 'Conta criada. Agora é só entrar.', email: form.email.trim() },
      })
    } catch (err) {
      setError(err.message || 'Não foi possível criar a conta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Criar conta"
      description="O cadastro é para professores. Depois de entrar, você responde aos convites de banca."
      onSubmit={handleSubmit}
      footer={
        <>
          Já tem conta?{' '}
          <Link to="/login" style={{ color: 'var(--chakra-colors-blue-600)', fontWeight: 500 }}>
            Entrar
          </Link>
        </>
      }
    >
      {error ? (
        <Alert.Root status="error" borderRadius="lg">
          <Alert.Indicator />
          <Alert.Title>{error}</Alert.Title>
        </Alert.Root>
      ) : null}

      <Field.Root required invalid={Boolean(errors.name)}>
        <Field.Label>
          Nome <Field.RequiredIndicator />
        </Field.Label>
        <Input
          value={form.name}
          onChange={(event) => change({ name: event.target.value })}
          placeholder="Como aparece para os colegas"
          autoComplete="name"
          autoFocus
        />
        <Field.ErrorText>{errors.name}</Field.ErrorText>
      </Field.Root>

      <Field.Root required invalid={Boolean(errors.email)}>
        <Field.Label>
          E-mail <Field.RequiredIndicator />
        </Field.Label>
        <Input
          type="email"
          value={form.email}
          onChange={(event) => change({ email: event.target.value })}
          placeholder="voce@email.com"
          autoComplete="email"
        />
        <Field.HelperText>Você vai usar este e-mail para entrar.</Field.HelperText>
        <Field.ErrorText>{errors.email}</Field.ErrorText>
      </Field.Root>

      <Field.Root required invalid={Boolean(errors.password)}>
        <Field.Label>
          Senha <Field.RequiredIndicator />
        </Field.Label>
        <PasswordInput
          value={form.password}
          onChange={(event) => change({ password: event.target.value })}
          autoComplete="new-password"
        />
        <Field.ErrorText>{errors.password}</Field.ErrorText>
      </Field.Root>

      <Button type="submit" colorPalette="blue" size="lg" w="100%" loading={loading} loadingText="Criando conta">
        Criar conta
      </Button>
    </AuthCard>
  )
}
