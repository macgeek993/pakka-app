// offlineQueue.ts — manages offline write queue in AsyncStorage

import 'react-native-get-random-values'
import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import { supabase } from './supabase'
import { v4 as uuidv4 } from 'uuid'

const QUEUE_KEY = 'pakka_offline_queue'

export interface QueuedWrite {
  id: string
  table: string
  operation: 'upsert' | 'insert' | 'update'
  payload: Record<string, unknown>
  timestamp: string
}

// Add a write to the queue
export async function queueWrite(
  table: string,
  operation: 'upsert' | 'insert' | 'update',
  payload: Record<string, unknown>
): Promise<void> {
  const existing = await getQueue()
  const newItem: QueuedWrite = {
    id: uuidv4(),
    table,
    operation,
    payload,
    timestamp: new Date().toISOString(),
  }
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify([...existing, newItem]))
}

// Get all queued writes
export async function getQueue(): Promise<QueuedWrite[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// Flush queue to Supabase on reconnect
export async function flushQueue(): Promise<void> {
  const queue = await getQueue()
  if (queue.length === 0) return

  const failed: QueuedWrite[] = []

  for (const write of queue) {
    try {
      await (supabase.from(write.table) as any)[write.operation](write.payload)
    } catch (error) {
      console.error('Queue flush failed for:', write.id, error)
      failed.push(write)
    }
  }

  if (failed.length > 0) {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(failed))
  } else {
    await AsyncStorage.removeItem(QUEUE_KEY)
  }
}

// Write with offline support — checks connection first
export async function writeWithOfflineSupport(
  table: string,
  operation: 'upsert' | 'insert' | 'update',
  payload: Record<string, unknown>
): Promise<{ queued: boolean }> {
  const netInfo = await NetInfo.fetch()

  if (netInfo.isConnected) {
    await (supabase.from(table) as any)[operation](payload)
    return { queued: false }
  } else {
    await queueWrite(table, operation, payload)
    return { queued: true }
  }
}