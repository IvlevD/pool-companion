import { db } from '../db'
import type { ChemicalInventoryItem } from '../../types/inventory'

export function addInventoryItem(item: Omit<ChemicalInventoryItem, 'id'>) {
  return db.inventory.add(item as ChemicalInventoryItem)
}

export function getAllInventoryItems(): Promise<ChemicalInventoryItem[]> {
  return db.inventory.orderBy('name').toArray()
}

export function updateInventoryItem(id: number, patch: Partial<ChemicalInventoryItem>): Promise<number> {
  return db.inventory.update(id, patch)
}

export function deleteInventoryItem(id: number): Promise<void> {
  return db.inventory.delete(id)
}
