import { Box, Button, Flex, HStack, Text } from '@chakra-ui/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { homePath, isAuthenticated } from '@/auth/session'
import { Brand } from '@/components/Brand'

// Moldura das páginas sem login: agenda pública, entrar e criar conta.
export function PublicShell({ children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const logged = isAuthenticated()

  return (
    <Flex minH="100svh" direction="column">
      <Box
        as="header"
        bg="bg"
        borderBottomWidth="1px"
        borderColor="border"
        position="sticky"
        top="0"
        zIndex="docked"
      >
        <Flex maxW="1100px" mx="auto" h="16" px={{ base: '4', md: '6' }} align="center" justify="space-between" gap="4">
          <Brand compact={!logged} />
          <HStack gap="2">
            {logged ? (
              <Button size="sm" colorPalette="blue" onClick={() => navigate(homePath())}>
                Ir para o painel
              </Button>
            ) : (
              <>
                {pathname !== '/login' ? (
                  <Button size="sm" variant="ghost" onClick={() => navigate('/login')}>
                    Entrar
                  </Button>
                ) : null}
                {pathname !== '/cadastro' ? (
                  <Button size="sm" colorPalette="blue" onClick={() => navigate('/cadastro')}>
                    Criar conta
                  </Button>
                ) : null}
              </>
            )}
          </HStack>
        </Flex>
      </Box>

      <Box as="main" flex="1">
        {children}
      </Box>

      <Box as="footer" py="6" textAlign="center">
        <Text fontSize="sm" color="fg.muted">
          Agenda de Bancas de TCC
        </Text>
      </Box>
    </Flex>
  )
}
