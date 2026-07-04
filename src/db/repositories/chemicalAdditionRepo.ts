import { db } from '../db'
import type { ChemicalAddition } from '../../types/chemicalAddition'

export function addChemicalAddition(item: Omit<ChemicalAddition, 'id'>) {
  return db.chemicalAdditions.add(item as ChemicalAddition)
}

export function getAllChemicalAdditions(): Promise<ChemicalAddition[]> {
  return db.chemicalAdditions.toArray()
}

export function clearAllChemicalAdditions(): Promise<void> {
  return db.chemicalAdditions.clear()
}
