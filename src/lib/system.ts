'use client'

import { useSyncExternalStore } from 'react'

export type SystemState = { crt: boolean; bw: boolean; keys: boolean; terminal: boolean }

const DEFAULTS: SystemState = { crt: true, bw: false, keys: true, terminal: false }
const STORAGE_KEY = 'ak-system'

let state = DEFAULTS
let restored = false
const listeners = new Set<() => void>()

function applyClasses() {
  document.documentElement.classList.toggle('crt', state.crt)
  document.documentElement.classList.toggle('bw', state.bw)
}

export function getSystem() {
  return state
}

/** `persist: false` is for automatic changes, so a slow moment never becomes the saved preference. */
export function setSystem(patch: Partial<SystemState>, persist = true) {
  state = { ...state, ...patch }
  applyClasses()
  if (persist) {
    try {
      const { crt, bw, keys } = state
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ crt, bw, keys }))
    } catch {
      // Storage can be blocked (private mode); the setting then lasts for this visit only.
    }
  }
  listeners.forEach((l) => l())
}

export function restoreSystem() {
  if (restored) return
  restored = true
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<SystemState> | null
    for (const key of ['crt', 'bw', 'keys'] as const) {
      const value = saved?.[key]
      if (typeof value === 'boolean') state = { ...state, [key]: value }
    }
  } catch {
    // Unreadable settings fall back to the defaults.
  }
  applyClasses()
  listeners.forEach((l) => l())
}

export function subscribeSystem(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function useSystem() {
  return useSyncExternalStore(subscribeSystem, getSystem, () => DEFAULTS)
}
