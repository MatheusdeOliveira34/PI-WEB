import { Box, HStack, Text } from '@chakra-ui/react'
import { Link } from 'react-router-dom'
import { CapIcon } from '@/components/ui/icons'

export function Brand({ to = '/', compact = false }) {
  return (
    <Link to={to} style={{ textDecoration: 'none' }} aria-label="Agenda de Bancas, página inicial">
      <HStack gap="2.5">
        <Box bg="blue.600" color="white" borderRadius="lg" p="1.5" display="flex">
          <CapIcon boxSize="5" />
        </Box>
        <Text
          fontWeight="semibold"
          fontSize="md"
          color="gray.900"
          whiteSpace="nowrap"
          display={compact ? { base: 'none', sm: 'block' } : 'block'}
        >
          Agenda de Bancas
        </Text>
      </HStack>
    </Link>
  )
}
