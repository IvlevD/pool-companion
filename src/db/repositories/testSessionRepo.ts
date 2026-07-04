import { db } from '../db'
import type { TestSession } from '../../types/testEntry'

export function addTestSession(session: Omit<TestSession, 'id'>) {
  return db.testSessions.add(session as TestSession)
}

export function getAllTestSessions(): Promise<TestSession[]> {
  return db.testSessions.orderBy('timestamp').toArray()
}

export function getLatestTestSession(): Promise<TestSession | undefined> {
  return db.testSessions.orderBy('timestamp').last()
}

export function deleteTestSession(id: number): Promise<void> {
  return db.testSessions.delete(id)
}

export function clearAllTestSessions(): Promise<void> {
  return db.testSessions.clear()
}
