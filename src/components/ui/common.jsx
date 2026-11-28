import {
  Badge,
  Box,
  Button,
  Dialog,
  EmptyState,
  Flex,
  Heading,
  HStack,
  Portal,
  Skeleton,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react'
import { CheckIcon, ClockIcon, MinusIcon, XIcon } from '@/components/ui/icons'

// Peças repetidas em todas as telas. Mantêm o mesmo espaçamento, borda e tom de texto.

export function PageHeader({ title, description, actions }) {
  return (
    <Flex
      direction={{ base: 'column', md: 'row' }}
      justify="space-between"
      align={{ base: 'stretch', md: 'flex-end' }}
      gap="4"
    >
      <Stack gap="1">
        <Heading as="h1" size="2xl" letterSpacing="tight">
          {title}
        </Heading>
        {description ? (
          <Text color="fg.muted" maxW="2xl">
            {description}
          </Text>
        ) : null}
      </Stack>
      {actions ? (
        <HStack gap="2" flexShrink="0">
          {actions}
        </HStack>
      ) : null}
    </Flex>
  )
}

export function Panel(props) {
  return <Box bg="bg" borderWidth="1px" borderColor="border" borderRadius="xl" p={{ base: '4', md: '5' }} {...props} />
}

const STATUS_ICON = {
  green: CheckIcon,
  yellow: ClockIcon,
  red: XIcon,
  gray: MinusIcon,
}

// A cor nunca vem sozinha: sempre ícone + texto (RNF09).
export function StatusBadge({ meta, children, ...props }) {
  const StatusIcon = STATUS_ICON[meta.color] ?? MinusIcon
  return (
    <Badge colorPalette={meta.color} variant="subtle" gap="1" px="2" {...props}>
      <StatusIcon boxSize="3" />
      {children ?? meta.label}
    </Badge>
  )
}

export function EmptyMessage({ icon, title, description, children }) {
  return (
    <EmptyState.Root borderWidth="1px" borderStyle="dashed" borderColor="border" borderRadius="xl" bg="bg">
      <EmptyState.Content>
        {icon ? <EmptyState.Indicator>{icon}</EmptyState.Indicator> : null}
        <VStack textAlign="center">
          <EmptyState.Title>{title}</EmptyState.Title>
          {description ? <EmptyState.Description>{description}</EmptyState.Description> : null}
        </VStack>
        {children}
      </EmptyState.Content>
    </EmptyState.Root>
  )
}

export function LoadingList({ rows = 3, height = '20' }) {
  return (
    <Stack gap="3" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} height={height} borderRadius="xl" />
      ))}
    </Stack>
  )
}

// Substitui o window.confirm: diz o que vai acontecer e deixa o botão com o nome da ação.
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  colorPalette = 'red',
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Dialog.Root
      role="alertdialog"
      size="sm"
      open={open}
      onOpenChange={(details) => {
        if (!details.open) onCancel()
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text color="fg.muted">{description}</Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="outline" onClick={onCancel}>
                Cancelar
              </Button>
              <Button colorPalette={colorPalette} loading={loading} onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
