import { Button, Flex, Group, Heading, HStack, Stack, Text } from '@chakra-ui/react'
import { EmptyMessage, Panel, StatusBadge } from '@/components/ui/common'
import { CalendarCheckIcon, CheckIcon, XIcon } from '@/components/ui/icons'
import { AVAILABILITY } from '@/constants/status'
import { formatLongDay, formatRange, groupByDay } from '@/utils/dates'

// Aba Disponibilidade do professor: diga em quais horários propostos você pode.
export function ProfessorAvailability({ slots, busy, onRespond, onRespondDay }) {
  if (slots.length === 0) {
    return (
      <EmptyMessage
        icon={<CalendarCheckIcon />}
        title="Nenhum horário para responder"
        description="Quando o coordenador propuser horários para você, eles aparecem aqui."
      />
    )
  }

  return (
    <Stack gap="8">
      {groupByDay(slots).map((group) => {
        const open = group.items.filter((slot) => !slot.locked)
        return (
          <Stack key={group.key} gap="3" as="section">
            <Flex justify="space-between" align="center" wrap="wrap" gap="2">
              <Heading as="h2" size="sm">
                {formatLongDay(group.items[0].start)}
              </Heading>
              {open.length > 1 ? (
                <HStack gap="1">
                  <Text fontSize="xs" color="fg.muted">
                    Marcar o dia todo:
                  </Text>
                  <Button size="xs" variant="ghost" colorPalette="green" disabled={busy} onClick={() => onRespondDay(open, 'ACCEPTED')}>
                    Disponível
                  </Button>
                  <Button size="xs" variant="ghost" colorPalette="red" disabled={busy} onClick={() => onRespondDay(open, 'DECLINED')}>
                    Indisponível
                  </Button>
                </HStack>
              ) : null}
            </Flex>

            <Panel p="0" overflow="hidden">
              {group.items.map((slot, index) => {
                const accepted = slot.myResponse === 'ACCEPTED'
                const declined = slot.myResponse === 'DECLINED'
                return (
                  <Flex
                    key={slot.id}
                    px={{ base: '4', md: '5' }}
                    py="3.5"
                    borderTopWidth={index ? '1px' : '0'}
                    borderColor="border"
                    justify="space-between"
                    align={{ base: 'flex-start', sm: 'center' }}
                    direction={{ base: 'column', sm: 'row' }}
                    gap="3"
                  >
                    <HStack gap="3">
                      <Text fontWeight="medium" minW="110px">
                        {formatRange(slot.start, slot.end)}
                      </Text>
                      {slot.myResponse === 'PENDING' ? <StatusBadge meta={AVAILABILITY.PENDING} /> : null}
                      {slot.locked ? <Text fontSize="sm" color="fg.muted">Já começou</Text> : null}
                    </HStack>
                    <Group attached role="group" aria-label={`Disponibilidade ${formatRange(slot.start, slot.end)}`}>
                      <Button
                        size="sm"
                        colorPalette={accepted ? 'green' : 'gray'}
                        variant={accepted ? 'solid' : 'outline'}
                        aria-pressed={accepted}
                        disabled={busy || slot.locked}
                        onClick={() => !accepted && onRespond(slot.id, 'ACCEPTED')}
                      >
                        <CheckIcon /> Disponível
                      </Button>
                      <Button
                        size="sm"
                        colorPalette={declined ? 'red' : 'gray'}
                        variant={declined ? 'solid' : 'outline'}
                        aria-pressed={declined}
                        disabled={busy || slot.locked}
                        onClick={() => !declined && onRespond(slot.id, 'DECLINED')}
                      >
                        <XIcon /> Indisponível
                      </Button>
                    </Group>
                  </Flex>
                )
              })}
            </Panel>
          </Stack>
        )
      })}
    </Stack>
  )
}
