import { describe, expect, it } from 'vitest'
import { parseNutrients, sumNutrients } from './nutrition'

const n = (calories: number, protein = 0) => ({ calories, protein, carbs: 1, fat: 1, fibre: 0, sugar: 0 })

describe('sumNutrients', () => {
  it('adds up only items that have nutrients', () => {
    const { total, counted } = sumNutrients([{ nutrients: n(200, 10) }, { nutrients: null }, { nutrients: n(150, 5) }])
    expect(counted).toBe(2)
    expect(total).toMatchObject({ calories: 350, protein: 15, carbs: 2, fat: 2 })
  })

  it('is zero for an empty day', () => {
    expect(sumNutrients([])).toEqual({ total: { ...n(0), carbs: 0, fat: 0 }, counted: 0 })
  })
})

describe('parseNutrients', () => {
  it('accepts a complete object and drops extra fields', () => {
    expect(parseNutrients({ ...n(100), note: 'x' })).toEqual(n(100))
  })

  it('rejects missing, negative or non-numeric values', () => {
    expect(parseNutrients({ calories: 100 })).toBeNull()
    expect(parseNutrients({ ...n(100), fat: -1 })).toBeNull()
    expect(parseNutrients({ ...n(100), sugar: '3' })).toBeNull()
    expect(parseNutrients(null)).toBeNull()
  })
})
