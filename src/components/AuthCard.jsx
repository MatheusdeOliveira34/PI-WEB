import { useState } from 'react'
import { Box, Button, Heading, Input, InputGroup, Stack, Text } from '@chakra-ui/react'
import { PublicShell } from '@/components/PublicShell'

// Cartão central usado por Entrar e Criar conta.
export function AuthCard({ title, description, onSubmit, children, footer }) {
  return (
    <PublicShell>
      <Box display="flex" justifyContent="center" px="4" py={{ base: '10', md: '16' }}>
        <Box
          as="form"
          onSubmit={onSubmit}
          noValidate
          w="100%"
          maxW="420px"
          bg="bg"
          borderWidth="1px"
          borderColor="border"
          borderRadius="2xl"
          shadow="sm"
          p={{ base: '6', md: '8' }}
        >
          <Stack gap="6">
            <Stack gap="1">
              <Heading as="h1" size="xl">
                {title}
              </Heading>
              <Text color="fg.muted">{description}</Text>
            </Stack>
            <Stack gap="4">{children}</Stack>
            {footer ? (
              <Text textAlign="center" color="fg.muted" fontSize="sm" pt="4" borderTopWidth="1px" borderColor="border">
                {footer}
              </Text>
            ) : null}
          </Stack>
        </Box>
      </Box>
    </PublicShell>
  )
}

export function PasswordInput({ value, onChange, autoComplete, placeholder = 'Sua senha' }) {
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup
      endElement={
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </Button>
      }
      endOffset="-24px"
    >
      <Input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </InputGroup>
  )
}
