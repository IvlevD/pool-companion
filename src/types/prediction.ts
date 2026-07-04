import type { TestParameterKey } from './testEntry'

export interface PredictionPoint {
  date: string
  parameter: TestParameterKey
  ppm: number
  kind: 'historical' | 'predicted'
}
