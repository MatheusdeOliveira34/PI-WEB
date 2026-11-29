import { Box, Button, Flex, Heading, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { EmptyMessage, Panel, StatusBadge } from '@/components/ui/common'
import { CalendarIcon, CapIcon, ClipboardCheckIcon, ClockIcon, UserIcon, UsersIcon } from '@/components/ui/icons'
import { OVERALL, RESPONSE } from '@/constants/status'
import { formatLongDay, formatRange } from '@/utils/dates'

function Info({ icon, children }) {
  return (
    <HStack gap="2.5" align="flex-start" fontSize="sm">
      <Box color="fg.muted" pt="0.5">{icon}</Box>
      <Box>{children}</Box>
    </HStack>
  )
}

function BoardCard({ appointment, busy, onRespond, past }) {
  const myStatus = appointment.participants?.[0]?.status || 'PENDING'
  const overall = OVERALL[appointment.overallStatus] ?? OVERALL.WAITING
  const colleagues = appointment.colleagues ?? []

  return (
    <Panel display="flex" flexDirection="column" gap="4" opacity={past ? 0.75 : 1}>
      <Stack gap="2">
        <StatusBadge meta={overall} w="fit-content">Banca {overall.label.toLowerCase()}</StatusBadge>
        <Text fontWeight="semibold" fontSize="md">{appointment.title}</Text>
        {appointment.theme ? <Text fontSize="sm" color="fg.muted">Tema: {appointment.theme}</Text> : null}
        <Text fontSize="sm" color="fg.muted">{overall.description}</Text>
      </Stack>

      <Stack gap="2">
        <Info icon={<UserIcon />}>{appointment.studentName}</Info>
        {appointment.advisor ? (
          <Info icon={<CapIcon />}>
            Orientador: {appointment.advisor.name}
            {appointment.coAdvisor ? ` · Coorientador: ${appointment.coAdvisor.name}` : ''}
          </Info>
        ) : null}
        <Info icon={<CalendarIcon />}>
          <Text>{formatLongDay(appointment.start)}</Text>
        </Info>
        <Info icon={<ClockIcon />}>{formatRange(appointment.start, appointment.end)}</Info>
        <Info icon={<UsersIcon />}>
          {colleagues.length ? `Com ${colleagues.map((colleague) => colleague.name).join(', ')}` : 'Só você na banca'}
        </Info>
      </Stack>

      <Flex
        mt="auto"
        pt="4"
        borderTopWidth="1px"
        borderColor="border"
        justify="space-between"
        align="center"
        wrap="wrap"
        gap="3"
      >
        <HStack gap="2">
          <Text fontSize="sm" color="fg.muted">Sua resposta:</Text>
          <StatusBadge meta={RESPONSE[myStatus]} />
        </HStack>
        {past ? null : (
          <HStack gap="2">
            {myStatus !== 'DECLINED' ? (
              <Button size="sm" variant="ghost" colorPalette="red" disabled={busy} onClick={() => onRespond(appointment.id, 'DECLINED')}>
                Não poderei
              </Button>
            ) : null}
            {myStatus !== 'ACCEPTED' ? (
              <Button size="sm" colorPalette="green" disabled={busy} onClick={() => onRespond(appointment.id, 'ACCEPTED')}>
                Confirmar presença
              </Button>
            ) : null}
          </HStack>
        )}
      </Flex>
    </Panel>
  )
}

// Aba Bancas do professor: próximas primeiro; as que já aconteceram ficam abaixo, só para consulta.
export function ProfessorBoards({ appointments, busy, onRespond }) {
  if (appointments.length === 0) {
    return (
      <EmptyMessage
        icon={<ClipboardCheckIcon />}
        title="Nenhuma banca ainda"
        description="Quando o coordenador marcar uma banca com você, ela aparece aqui para você confirmar presença."
      />
    )
  }

  const now = new Date()
  const upcoming = appointments.filter((item) => new Date(item.start) > now)
  const past = appointments.filter((item) => new Date(item.start) <= now).reverse()

  return (
    <Stack gap="8">
      {upcoming.length ? (
        <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap="4">
          {upcoming.map((appointment) => (
            <BoardCard key={appointment.id} appointment={appointment} busy={busy} onRespond={onRespond} />
          ))}
        </SimpleGrid>
      ) : (
        <Text color="fg.muted">Nenhuma banca futura.</Text>
      )}

      {past.length ? (
        <Stack gap="3" as="section">
          <Heading as="h2" size="sm" color="fg.muted">Já aconteceram</Heading>
          <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap="4">
            {past.map((appointment) => (
              <BoardCard key={appointment.id} appointment={appointment} past />
            ))}
          </SimpleGrid>
        </Stack>
      ) : null}
    </Stack>
  )
}
