import { describe, expect, it } from 'vitest'
import { FiltreManette, voisin, type Rect } from '../src/shared/navigationSpatiale'

const r = (left: number, top: number, width = 40, height = 40): Rect => ({ left, top, width, height })
const el = (nom: string): { nom: string } => ({ nom })

describe('navigation façon console (flèches, manette)', () => {
  // une grille de tuiles : A B C sur une ligne, D sous A
  const A = el('A')
  const B = el('B')
  const C = el('C')
  const D = el('D')
  const tuiles = [
    { e: A, r: r(0, 0) },
    { e: B, r: r(60, 0) },
    { e: C, r: r(120, 0) },
    { e: D, r: r(0, 60) }
  ]
  const sauf = (x: { nom: string }): typeof tuiles => tuiles.filter((t) => t.e !== x)

  it('va au voisin le plus proche dans la direction', () => {
    expect(voisin(r(0, 0), sauf(A), 'droite')).toBe(B)
    expect(voisin(r(60, 0), sauf(B), 'droite')).toBe(C)
    expect(voisin(r(60, 0), sauf(B), 'gauche')).toBe(A)
    expect(voisin(r(0, 0), sauf(A), 'bas')).toBe(D)
    expect(voisin(r(0, 60), sauf(D), 'haut')).toBe(A)
  })

  it('préfère ce qui est aligné à ce qui est en diagonale', () => {
    // depuis D, vers la droite : rien sur la même ligne, B (diagonale proche) plutôt que C (diagonale lointaine)
    expect(voisin(r(0, 60), sauf(D), 'droite')).toBe(B)
  })

  it('ne bouge pas quand il n’y a rien dans la direction', () => {
    expect(voisin(r(120, 0), sauf(C), 'droite')).toBeNull()
    expect(voisin(r(0, 0), sauf(A), 'haut')).toBeNull()
  })
})

describe('manette au retour du focus', () => {
  it('ignore un bouton déjà tenu jusqu’à ce qu’il soit relâché', () => {
    const f = new FiltreManette()
    expect(f.utilisables([])).toEqual([])
    expect(f.utilisables(['a'])).toEqual(['a'])
    f.suspendre()
    expect(f.utilisables(['a'])).toEqual([])
    expect(f.utilisables(['a', 'bas'])).toEqual(['bas'])
    expect(f.utilisables([])).toEqual([])
    expect(f.utilisables(['a'])).toEqual(['a'])
  })
})
