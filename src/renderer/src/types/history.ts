export interface HistorySession {
  id: string
  startedAt: number
  endedAt: number
  targetLength: number
  totalChars: number
  correctChars: number
  incorrectChars: number
  correctedErrors: number
  uncorrectedErrors: number
  accuracy: number
  grossWpm: number
  netWpm: number
  source: 'practice' | 'lesson' | 'game' | 'challenge'
  sourceId?: string
}

export interface HistoryFile {
  _version: number
  sessions: HistorySession[]
}