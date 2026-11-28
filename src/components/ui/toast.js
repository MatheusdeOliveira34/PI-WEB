import { createToaster } from '@chakra-ui/react'

// Avisos rápidos de sucesso ou erro: toaster.create({ type: 'success', title: '...' })
export const toaster = createToaster({
  placement: 'bottom-end',
  pauseOnPageIdle: true,
})
