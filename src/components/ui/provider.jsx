import { ChakraProvider, createSystem, defaultConfig } from '@chakra-ui/react'
import { Toaster } from '@/components/ui/toaster'

// Tema padrão do Chakra com uma fonte só e fundo cinza claro nas páginas.
const system = createSystem(defaultConfig, {
  globalCss: {
    body: { bg: 'gray.50', color: 'gray.900' },
  },
  theme: {
    tokens: {
      fonts: {
        heading: { value: "'Inter', system-ui, sans-serif" },
        body: { value: "'Inter', system-ui, sans-serif" },
      },
    },
  },
})

export function Provider({ children }) {
  return (
    <ChakraProvider value={system}>
      {children}
      <Toaster />
    </ChakraProvider>
  )
}
