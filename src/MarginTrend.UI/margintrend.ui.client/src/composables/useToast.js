import { useToast as usePrimeToast } from 'primevue/usetoast'

export function useToast() {
  const toast = usePrimeToast()

  function showToast(message, type = '') {
    const severity = type === 'success'
      ? 'success'
      : type === 'error'
        ? 'error'
        : 'info'

    toast.add({
      severity,
      summary: message,
      life: 3200
    })
  }

  return { showToast }
}
