import { Box, Button, Heading, Stack } from '@chakra-ui/react'
import { clearSession } from '@/auth/session'

export function AuthenticatedPage() {
  function handleLogout() {
    clearSession()
    window.location.href = '/login'
  }

  return (
    <Box minH="100svh" display="grid" placeItems="center" px="6">
      <Stack gap="6" align="center">
        <Heading size="4xl">usuario autenticado</Heading>
        <Button colorPalette="red" variant="outline" onClick={handleLogout}>
          Sair
        </Button>
      </Stack>
    </Box>
  )
}
