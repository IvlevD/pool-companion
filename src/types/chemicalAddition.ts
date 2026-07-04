export interface ChemicalAddition {
  id?: number
  sessionTimestamp: number
  parameter: 'FC' | 'TA' | 'CH' | 'pH' | 'CYA'
  amount?: number
  unit?: string
  text: string
}
