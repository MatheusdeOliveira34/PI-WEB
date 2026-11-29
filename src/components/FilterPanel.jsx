import { Button, Field, HStack, Input, SimpleGrid, Stack, Switch, Text } from '@chakra-ui/react'
import { Panel } from '@/components/ui/common'
import { CheckIcon } from '@/components/ui/icons'

// Filtros das telas de Bancas e Disponibilidade: professores, período e uma chave.
// filter = { professorIds, from, to, [toggleKey]: boolean }
export function FilterPanel({ professors, filter, toggleKey, toggleLabel, professorsHint, onChange, onClear }) {
  const filtered = filter.professorIds.length > 0 || filter.from || filter.to || filter[toggleKey]

  function toggleProfessor(id) {
    const ids = filter.professorIds
    onChange({ professorIds: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] })
  }

  return (
    <Panel>
      <Stack gap="5">
        <Stack gap="2">
          <HStack justify="space-between">
            <Text fontWeight="medium" fontSize="sm">Professores</Text>
            {filtered ? (
              <Button size="xs" variant="ghost" onClick={onClear}>
                Limpar filtros
              </Button>
            ) : null}
          </HStack>
          <HStack gap="2" wrap="wrap" role="group" aria-label="Professores">
            {professors.map((professor) => {
              const active = filter.professorIds.includes(professor.id)
              return (
                <Button
                  key={professor.id}
                  size="sm"
                  borderRadius="full"
                  variant={active ? 'solid' : 'outline'}
                  colorPalette={active ? 'blue' : 'gray'}
                  aria-pressed={active}
                  onClick={() => toggleProfessor(professor.id)}
                >
                  {active ? <CheckIcon boxSize="3" /> : null}
                  {professor.name}
                </Button>
              )
            })}
          </HStack>
          {professorsHint ? <Text fontSize="xs" color="fg.muted">{professorsHint}</Text> : null}
        </Stack>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap="4" alignItems="end">
          <Field.Root>
            <Field.Label>De</Field.Label>
            <Input type="date" value={filter.from} onChange={(event) => onChange({ from: event.target.value })} />
          </Field.Root>
          <Field.Root>
            <Field.Label>Até</Field.Label>
            <Input type="date" value={filter.to} onChange={(event) => onChange({ to: event.target.value })} />
          </Field.Root>
          <Switch.Root
            checked={filter[toggleKey]}
            onCheckedChange={(details) => onChange({ [toggleKey]: details.checked })}
            pb="2"
          >
            <Switch.HiddenInput />
            <Switch.Control />
            <Switch.Label>{toggleLabel}</Switch.Label>
          </Switch.Root>
        </SimpleGrid>
      </Stack>
    </Panel>
  )
}
