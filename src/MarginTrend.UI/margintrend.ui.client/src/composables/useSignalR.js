import { ref } from 'vue'

// Faz 1: mock baglanti durumu; Faz 2'de NotificationHub'a baglanacak
const isConnected = ref(true)
const connectionError = ref(null)

export function useSignalR() {
  async function connect() {
    isConnected.value = true
    connectionError.value = null
  }

  function disconnect() {
    isConnected.value = false
  }

  return {
    isConnected,
    connectionError,
    connect,
    disconnect
  }
}
