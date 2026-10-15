import { Box, Button, Stack, Text } from '@chakra-ui/react'
import { NavLink, Outlet } from 'react-router-dom'
import { clearSession, getUsername } from '@/auth/session'

const menuItems = [
  { to: '/calendario', label: 'Calendário' },
  { to: '/usuarios', label: 'Usuários' },
]

export function AppLayout() {
  const username = getUsername()

  function handleLogout() {
    clearSession()
    window.location.href = '/login'
  }

  return (
    <Box display="flex" minH="100svh">
      <Box
        as="aside"
        w="240px"
        flexShrink="0"
        borderRightWidth="1px"
        borderColor="gray.200"
        bg="gray.50"
        display="flex"
        flexDirection="column"
        p="4"
      >
        <Text fontSize="sm" color="gray.600" mb="6" px="3">
          {username}
        </Text>

        <Stack gap="1" flex="1">
          {menuItems.map((item) => (
            <NavLink key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
              {({ isActive }) => (
                <Box
                  px="3"
                  py="2"
                  borderRadius="md"
                  fontWeight="medium"
                  bg={isActive ? 'blue.500' : 'transparent'}
                  color={isActive ? 'white' : 'gray.800'}
                  _hover={{ bg: isActive ? 'blue.600' : 'gray.200' }}
                >
                  {item.label}
                </Box>
              )}
            </NavLink>
          ))}
        </Stack>

        <Button variant="outline" colorPalette="red" onClick={handleLogout}>
          Sair
        </Button>
      </Box>

      <Box flex="1" p="8">
        <Outlet />
      </Box>
    </Box>
  )
}
