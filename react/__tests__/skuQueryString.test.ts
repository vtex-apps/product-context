/* eslint-env jest */
import { getSelectedSKUFromQueryString } from '../modules/skuQueryString'

const variation = (name: string, value: string) => [{ name, values: [value] }]

const available = (itemId: string, color = 'Red') =>
  ({
    itemId,
    variations: variation('Color', color),
    sellers: [{ commertialOffer: { AvailableQuantity: 1 } }],
  } as any)

const soldOut = (itemId: string, color = 'Red') =>
  ({
    itemId,
    variations: variation('Color', color),
    sellers: [{ commertialOffer: { AvailableQuantity: 0 } }],
  } as any)

const noSellers = (itemId: string, color = 'Red') =>
  ({ itemId, variations: variation('Color', color), sellers: null } as any)

describe('getSelectedSKUFromQueryString', () => {
  it('lets skuId win over everything else', () => {
    const query = { skuId: '9', idsku: '8', property__Color: 'Red' } as any

    expect(getSelectedSKUFromQueryString(query, [available('1')])).toBe('9')
  })

  it('falls back to idsku', () => {
    expect(getSelectedSKUFromQueryString({ idsku: '8' }, [])).toBe('8')
  })

  it('returns undefined with no relevant query params', () => {
    expect(getSelectedSKUFromQueryString({}, [available('1')])).toBeUndefined()
  })

  it('picks the first available item among the matching ones', () => {
    const items = [
      soldOut('1'),
      available('2'),
      available('3'),
      available('4', 'Blue'),
    ]

    expect(
      getSelectedSKUFromQueryString({ property__Color: 'Red' } as any, items)
    ).toBe('2')
  })

  it('skips matching items with null sellers in favour of an available one', () => {
    const items = [noSellers('1'), available('2')]

    expect(
      getSelectedSKUFromQueryString({ property__Color: 'Red' } as any, items)
    ).toBe('2')
  })

  it('returns the first matching item when all have null sellers', () => {
    const items = [noSellers('1'), noSellers('2')]

    expect(
      getSelectedSKUFromQueryString({ property__Color: 'Red' } as any, items)
    ).toBe('1')
  })

  it('does not throw on an item with null variations and does not match it', () => {
    const items = [
      { itemId: '1', variations: null, sellers: null } as any,
      available('2'),
    ]

    expect(
      getSelectedSKUFromQueryString({ property__Color: 'Red' } as any, items)
    ).toBe('2')
  })

  it('returns undefined when only null-variations items exist', () => {
    const items = [{ itemId: '1', variations: null, sellers: null } as any]

    expect(
      getSelectedSKUFromQueryString({ property__Color: 'Red' } as any, items)
    ).toBeUndefined()
  })
})
