import { useEffect, useState } from 'react'
import {
  Badge,
  Box,
  CloseButton,
  Drawer,
  Flex,
  Heading,
  HStack,
  Portal,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import { listPublicAppointments } from '@/api/appointments'
import { EmptyMessage, LoadingList, StatusBadge } from '@/components/ui/common'
import { CalendarIcon, CapIcon, ClockIcon, UserIcon, UsersIcon } from '@/components/ui/icons'
import { OVERALL } from '@/constants/status'
import { formatLongDay, formatRange, isToday } from '@/utils/dates'

function InfoRow({ icon, label, children }) {
  return (
    <HStack align="flex-start" gap="3">
      <Box color="fg.muted" pt="0.5">{icon}</Box>
      <Stack gap="0">
        <Text fontSize="xs" color="fg.muted" textTransform="uppercase" letterSpacing="wide">
          {label}
        </Text>
        <Box>{children}</Box>
      </Stack>
    </HStack>
  )
}

function DetailDrawer({ appointment, onClose }) {
  return (
    <Drawer.Root open={Boolean(appointment)} onOpenChange={(details) => !details.open && onClose()} size="sm">
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content>
            {appointment ? (
              <>
                <Drawer.Header>
                  <Stack gap="2">
                    <StatusBadge meta={OVERALL.CONFIRMED} w="fit-content" />
                    <Drawer.Title>{appointment.title}</Drawer.Title>
                    {appointment.theme ? <Text color="fg.muted">Tema: {appointment.theme}</Text> : null}
                  </Stack>
                </Drawer.Header>
                <Drawer.Body>
                  <Stack gap="5">
                    <InfoRow icon={<UserIcon />} label="Aluno">
                      <Text fontWeight="medium">{appointment.studentName}</Text>
                    </InfoRow>
                    {appointment.advisor ? (
                      <InfoRow icon={<CapIcon />} label="Orientação">
                        <Text>Orientador: {appointment.advisor}</Text>
                        {appointment.coAdvisor ? <Text>Coorientador: {appointment.coAdvisor}</Text> : null}
                      </InfoRow>
                    ) : null}
                    <InfoRow icon={<CalendarIcon />} label="Data">
                      <Text>{formatLongDay(appointment.start)}</Text>
                    </InfoRow>
                    <InfoRow icon={<ClockIcon />} label="Horário">
                      <Text>{formatRange(appointment.start, appointment.end)}</Text>
                    </InfoRow>
                    <InfoRow icon={<UsersIcon />} label="Professores da banca">
                      <Stack gap="1" pt="1">
                        {(appointment.professors ?? []).map((name, index) => (
                          <Text key={`${name}-${index}`}>{name}</Text>
                        ))}
                      </Stack>
                    </InfoRow>
                  </Stack>
                </Drawer.Body>
                <Drawer.CloseTrigger asChild>
                  <CloseButton size="sm" />
                </Drawer.CloseTrigger>
              </>
            ) : null}
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}

function DateTile({ value }) {
  const date = new Date(value)
  const today = isToday(value)
  return (
    <Stack
      gap="0"
      align="center"
      justify="center"
      flexShrink="0"
      alignSelf="flex-start"
      w={{ base: '64px', md: '84px' }}
      py="3"
      borderRadius="xl"
      bg={today ? 'blue.600' : 'blue.50'}
      color={today ? 'white' : 'blue.800'}
    >
      <Text fontSize="xs" fontWeight="semibold" textTransform="uppercase" letterSpacing="wider">
        {date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
      </Text>
      <Text fontSize="3xl" fontWeight="bold" lineHeight="1">
        {date.getDate()}
      </Text>
      <Text fontSize="xs" textTransform="capitalize">
        {today ? 'Hoje' : date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}
      </Text>
    </Stack>
  )
}

function CardInfo({ icon, label, children }) {
  return (
    <HStack gap="2" align="flex-start" minW="0">
      <Box color="fg.muted" pt="0.5" flexShrink="0">{icon}</Box>
      <Text fontSize="sm" color="fg.muted" truncate>
        {label}: <Text as="span" color="fg" fontWeight="medium">{children}</Text>
      </Text>
    </HStack>
  )
}

function AppointmentCard({ appointment, onOpen }) {
  const professors = appointment.professors ?? []

  return (
    <Box
      as="button"
      type="button"
      onClick={onOpen}
      textAlign="left"
      w="100%"
      h="100%"
      bg="bg"
      borderWidth="1px"
      borderColor="border"
      borderRadius="2xl"
      p={{ base: '4', md: '5' }}
      shadow="xs"
      transition="all 0.15s"
      _hover={{ borderColor: 'blue.300', shadow: 'md', transform: 'translateY(-2px)' }}
      _focusVisible={{ outline: '2px solid', outlineColor: 'blue.500', outlineOffset: '2px' }}
      aria-label={`Ver detalhes da banca ${appointment.title}`}
    >
      <Flex gap={{ base: '4', md: '5' }} h="100%">
        <DateTile value={appointment.start} />

        <Stack gap="3" flex="1" minW="0">
          <HStack gap="2" wrap="wrap">
            <Badge variant="subtle" colorPalette="gray" gap="1">
              <ClockIcon boxSize="3" />
              {formatRange(appointment.start, appointment.end)}
            </Badge>
            <StatusBadge meta={OVERALL.CONFIRMED} />
          </HStack>

          <Stack gap="1.5">
            <Text fontWeight="semibold" fontSize="lg" lineHeight="short" lineClamp="2">
              {appointment.title}
            </Text>
            {appointment.theme ? (
              <Badge colorPalette="blue" variant="outline" w="fit-content" maxW="100%" truncate>
                {appointment.theme}
              </Badge>
            ) : null}
          </Stack>

          <Stack gap="1.5">
            <CardInfo icon={<UserIcon />} label="Aluno">{appointment.studentName}</CardInfo>
            {appointment.advisor ? (
              <CardInfo icon={<CapIcon />} label="Orientação">
                {appointment.advisor}
                {appointment.coAdvisor ? ` e ${appointment.coAdvisor}` : ''}
              </CardInfo>
            ) : null}
            <CardInfo icon={<UsersIcon />} label="Banca">{professors.join(', ')}</CardInfo>
          </Stack>

          <Flex
            mt="auto"
            pt="3"
            borderTopWidth="1px"
            borderColor="border"
            justify="flex-end"
          >
            <Text fontSize="sm" fontWeight="medium" color="blue.600" flexShrink="0">
              Ver detalhes →
            </Text>
          </Flex>
        </Stack>
      </Flex>
    </Box>
  )
}

// Agenda pública: bancas confirmadas por todos os professores, em ordem de data.
export function PublicSchedule() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let active = true
    listPublicAppointments()
      .then((items) => {
        if (active) setAppointments([...items].sort((a, b) => new Date(a.start) - new Date(b.start)))
      })
      .catch((err) => {
        if (active) setError(err.message || 'Não foi possível carregar a agenda')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const now = new Date()
  const visible = appointments.filter((item) => new Date(item.end) >= now)

  let content
  if (loading) {
    content = <LoadingList rows={4} height="24" />
  } else if (error) {
    content = <EmptyMessage icon={<CalendarIcon />} title="Não foi possível carregar a agenda" description={error} />
  } else if (visible.length === 0) {
    content = (
      <EmptyMessage
        icon={<CalendarIcon />}
        title="Nenhuma banca confirmada por enquanto"
        description="As bancas aparecem aqui assim que todos os professores confirmam presença."
      />
    )
  } else {
    content = (
      <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
        {visible.map((appointment) => (
          <AppointmentCard key={appointment.id} appointment={appointment} onOpen={() => setSelected(appointment)} />
        ))}
      </SimpleGrid>
    )
  }

  return (
    <>
      <Box maxW="1100px" mx="auto" px={{ base: '4', md: '6' }} py={{ base: '6', md: '10' }}>
        {!loading && !error && visible.length ? (
          <HStack gap="2" mb="5">
            <Heading as="h1" size="md">Próximas bancas</Heading>
            <Badge colorPalette="blue" variant="solid" borderRadius="full">{visible.length}</Badge>
          </HStack>
        ) : null}
        {content}
      </Box>

      <DetailDrawer appointment={selected} onClose={() => setSelected(null)} />
    </>
  )
}
