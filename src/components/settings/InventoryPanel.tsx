import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import {
  addInventoryItem,
  deleteInventoryItem,
  getAllInventoryItems,
} from '../../db/repositories/inventoryRepo'
import type { ChemicalCategory } from '../../types/inventory'

const CATEGORIES: ChemicalCategory[] = ['chlorine', 'acid', 'base', 'stabilizer', 'other']
const UNITS = ['g', 'kg', 'oz', 'lb', 'mL', 'L', 'gal']

export function InventoryPanel() {
  const items = useLiveQuery(() => getAllInventoryItems(), []) ?? []
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ChemicalCategory>('chlorine')
  const [concentration, setConcentration] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('g')

  async function handleAdd() {
    if (!name.trim()) return
    await addInventoryItem({
      name: name.trim(),
      category,
      concentrationPercent: concentration ? Number(concentration) : undefined,
      quantity: quantity ? Number(quantity) : undefined,
      unit,
    })
    setName('')
    setConcentration('')
    setQuantity('')
  }

  return (
    <Card>
      <h3 className="pb-2 text-sm font-semibold text-ink-primary">Chemicals on hand</h3>

      <ul className="divide-y divide-border-hairline">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-2 text-sm">
            <span className="text-ink-primary">
              {item.name}
              {item.quantity ? ` — ${item.quantity} ${item.unit ?? ''}` : ''}
              {item.concentrationPercent ? ` (${item.concentrationPercent}%)` : ''}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-muted">{item.category}</span>
              <Button variant="ghost" onClick={() => item.id && deleteInventoryItem(item.id)}>
                Remove
              </Button>
            </div>
          </li>
        ))}
        {items.length === 0 && (
          <li className="py-2 text-sm text-ink-muted">No chemicals added yet.</li>
        )}
      </ul>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border-hairline pt-3">
        <input
          type="text"
          aria-label="Chemical name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Liquid chlorine"
          className="min-w-0 flex-1 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-ink-primary"
        />
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value as ChemicalCategory)}
          className="rounded-md border border-border-hairline bg-surface px-2 py-1 text-ink-primary backdrop-blur-md"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="number"
          aria-label="Quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Qty"
          className="w-16 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-right tabular-nums text-ink-primary"
        />
        <select
          aria-label="Unit"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="rounded-md border border-border-hairline bg-surface px-2 py-1 text-ink-primary backdrop-blur-md"
        >
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
        <input
          type="number"
          aria-label="Concentration percent"
          value={concentration}
          onChange={(e) => setConcentration(e.target.value)}
          placeholder="%"
          className="w-16 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-right tabular-nums text-ink-primary"
        />
        <Button onClick={handleAdd}>Add</Button>
      </div>
    </Card>
  )
}
