import { useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  CloseButton,
  Drawer,
  Flex,
  HStack,
  IconButton,
  Portal,
  Stack,
  Text,
} from '@chakra-ui/react'
import { NavLink, Outlet } from 'react-router-dom'
import { clearSession, getUsername, isAdmin } from '@/auth/session'
import { Brand } from '@/components/Brand'
import {
  CalendarCheckIcon,
  CalendarIcon,
  ClipboardCheckIcon,
  LogOutIcon,
  MenuIcon,
  UsersIcon,
} from '@/components/ui/icons'

const adminMenu = [
  { to: '/bancas', label: 'Bancas', icon: CalendarIcon },
  { to: '/disponibilidade', label: 'Disponibilidade', icon: CalendarCheckIcon },
  { to: '/usuarios', label: 'Usuários', icon: UsersIcon },
]

const professorMenu = [
  { to: '/agendamentos', label: 'Meus agendamentos', icon: ClipboardCheckIcon },
]

function handleLogout() {
  clearSession()
  window.location.href = '/login'
}

function NavItems({ items, onNavigate }) {
  return (
    <Stack as="nav" gap="1" aria-label="Menu principal">
      {items.map((item) => {
        const ItemIcon = item.icon
        return (
          <NavLink key={item.to} to={item.to} onClick={onNavigate} style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <HStack
                gap="3"
                px="3"
                py="2.5"
                borderRadius="lg"
                fontWeight="medium"
                fontSize="sm"
                bg={isActive ? 'blue.50' : 'transparent'}
                color={isActive ? 'blue.700' : 'gray.700'}
                _hover={{ bg: isActive ? 'blue.50' : 'gray.100' }}
                aria-current={isActive ? 'page' : undefined}
              >
                <ItemIcon boxSize="4.5" />
                <Text>{item.label}</Text>
              </HStack>
            )}
          </NavLink>
        )
      })}
    </Stack>
  )
}

function UserCard() {
  const email = getUsername() || ''
  return (
    <Stack gap="3" pt="4" borderTopWidth="1px" borderColor="border">
      <HStack gap="3">
        <Avatar.Root size="sm" colorPalette="blue">
          <Avatar.Fallback name={email} />
        </Avatar.Root>
        <Stack gap="0" minW="0">
          <Text fontSize="sm" fontWeight="medium" truncate>
            {email}
          </Text>
          <Text fontSize="xs" color="fg.muted">
            {isAdmin() ? 'Administrador' : 'Professor'}
          </Text>
        </Stack>
      </HStack>
      <Button variant="outline" size="sm" onClick={handleLogout}>
        <LogOutIcon /> Sair
      </Button>
    </Stack>
  )
}

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const items = isAdmin() ? adminMenu : professorMenu

  return (
    <Flex minH="100svh">
      <Flex
        as="aside"
        display={{ base: 'none', lg: 'flex' }}
        direction="column"
        w="260px"
        flexShrink="0"
        bg="bg"
        borderRightWidth="1px"
        borderColor="border"
        position="sticky"
        top="0"
        h="100svh"
        px="4"
        py="5"
        gap="8"
      >
        <Box px="2">
          <Brand to="/home" />
        </Box>
        <Box flex="1">
          <NavItems items={items} />
        </Box>
        <UserCard />
      </Flex>

      <Flex direction="column" flex="1" minW="0">
        <Flex
          as="header"
          display={{ base: 'flex', lg: 'none' }}
          h="14"
          px="4"
          align="center"
          justify="space-between"
          bg="bg"
          borderBottomWidth="1px"
          borderColor="border"
          position="sticky"
          top="0"
          zIndex="docked"
        >
          <Brand to="/home" />
          <IconButton aria-label="Abrir menu" variant="ghost" onClick={() => setMenuOpen(true)}>
            <MenuIcon boxSize="5" />
          </IconButton>
        </Flex>

        <Box as="main" flex="1" px={{ base: '4', md: '8' }} py={{ base: '6', md: '8' }}>
          <Box maxW="1200px" mx="auto">
            <Outlet />
          </Box>
        </Box>
      </Flex>

      <Drawer.Root open={menuOpen} onOpenChange={(details) => setMenuOpen(details.open)} placement="start" size="xs">
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content>
              <Drawer.Header>
                <Drawer.Title>Menu</Drawer.Title>
              </Drawer.Header>
              <Drawer.Body>
                <NavItems items={items} onNavigate={() => setMenuOpen(false)} />
              </Drawer.Body>
              <Drawer.Footer display="block">
                <UserCard />
              </Drawer.Footer>
              <Drawer.CloseTrigger asChild>
                <CloseButton size="sm" />
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </Flex>
  )
}
