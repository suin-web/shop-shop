import { ref } from 'vue'

let flashSequence = 0

const flash = ref(null)

export function showFlash(
  message,
  type = 'success',
) {
  flashSequence += 1

  flash.value = {
    id: flashSequence,
    message,
    type,
  }
}

export function clearFlash(id = null) {
  if (
    id !== null &&
    flash.value?.id !== id
  ) {
    return
  }

  flash.value = null
}

export function useFlashMessage() {
  return {
    flash,
    showFlash,
    clearFlash,
  }
}