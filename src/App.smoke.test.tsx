import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { seedSettings } from './db/seed'
import { addTestSession } from './db/repositories/testSessionRepo'

describe('App smoke test', () => {
  it('renders all four tabs without crashing and switches between them', async () => {
    await seedSettings()
    await addTestSession({
      timestamp: Date.now(),
      readings: [
        { parameter: 'FC', method: 'dropCount', rawInput: 15, computedPpm: 3 },
        { parameter: 'TC', method: 'dropCount', rawInput: 17, computedPpm: 3.4 },
        { parameter: 'pH', method: 'direct', rawInput: 7.4, computedPpm: 7.4 },
      ],
    })

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => expect(screen.getByText('Save test')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Trends' }))
    await waitFor(() => expect(screen.getByText('Chlorine (ppm)')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Recommendations' }))
    await waitFor(() => expect(screen.getByText(/Based on your test from/)).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Settings' }))
    await waitFor(() => expect(screen.getByText('Pool')).toBeInTheDocument())
    expect(screen.getByText('Chemicals on hand')).toBeInTheDocument()
  })
})
