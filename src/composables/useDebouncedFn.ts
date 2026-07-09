import { ref, watch, type Ref } from 'vue'

export function useDebouncedFn<T extends (...args: never[]) => void>(
  fn: T,
  delayMs = 300,
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delayMs)
  }
}

export function useDebouncedRef<T>(source: Ref<T>, delayMs = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  const update = useDebouncedFn((value: T) => {
    debounced.value = value
  }, delayMs)

  watch(source, (value) => update(value), { immediate: true })

  return debounced
}
