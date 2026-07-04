import { useLiveQuery } from 'dexie-react-hooks'
import { getAllTestSessions } from '../db/repositories/testSessionRepo'

export function useTestSessions() {
  const sessions = useLiveQuery(() => getAllTestSessions(), [])
  return { sessions: sessions ?? [] }
}
