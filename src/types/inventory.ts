export type ChemicalCategory = 'chlorine' | 'acid' | 'base' | 'stabilizer' | 'other'

export interface ChemicalInventoryItem {
  id?: number
  name: string
  category?: ChemicalCategory
  quantity?: number
  unit?: string
  concentrationPercent?: number
  notes?: string
}
