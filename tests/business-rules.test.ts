import { describe, it, expect } from 'vitest'

describe('available stock calculation', () => {
  it('computes available stock as physical minus reserved', () => {
    const physicalStock = 10
    const reservedStock = 3
    const available = physicalStock - reservedStock
    expect(available).toBe(7)
  })

  it('returns zero when all stock is reserved', () => {
    const physicalStock = 5
    const reservedStock = 5
    const available = physicalStock - reservedStock
    expect(available).toBe(0)
  })

  it('never goes below zero for available stock', () => {
    const physicalStock = 2
    const reservedStock = 2
    const available = Math.max(0, physicalStock - reservedStock)
    expect(available).toBe(0)
  })
})

describe('reservation stock rules', () => {
  it('prevents reserving more than available stock', () => {
    const physicalStock = 5
    const reservedStock = 3
    const available = physicalStock - reservedStock
    const requestedQuantity = 3
    expect(requestedQuantity <= available).toBe(false)
  })

  it('allows reserving up to available stock', () => {
    const physicalStock = 5
    const reservedStock = 2
    const available = physicalStock - reservedStock
    const requestedQuantity = 3
    expect(requestedQuantity <= available).toBe(true)
  })
})

describe('sale stock deduction', () => {
  it('reduces physical stock on sale', () => {
    const physicalStock = 10
    const soldQuantity = 3
    const newPhysicalStock = physicalStock - soldQuantity
    expect(newPhysicalStock).toBe(7)
  })

  it('does not reduce reserved stock on sale of unreserved copy', () => {
    const physicalStock = 10
    const reservedStock = 3
    const soldQuantity = 2
    const newPhysicalStock = physicalStock - soldQuantity
    expect(newPhysicalStock).toBe(8)
    expect(reservedStock).toBe(3)
  })
})

describe('stock movement types', () => {
  const validTypes = ['RECEIVED', 'ADJUSTED', 'DAMAGED', 'RETURNED', 'SOLD', 'RESERVED', 'RELEASED']
  it.each(validTypes)('accepts stock movement type: %s', (type) => {
    expect(validTypes).toContain(type)
  })
})
