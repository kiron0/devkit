import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

export function useClientValue<T>(getSnapshot: () => T, serverValue: T): T {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverValue)
}
