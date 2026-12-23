/* Navigation spatiale façon console (flèches du clavier, croix de la manette) : trouver l'élément voisin. */

export type Direction = 'haut' | 'bas' | 'gauche' | 'droite'

export interface Rect {
  left: number
  top: number
  width: number
  height: number
}

/** Le voisin le plus proche dans la direction : distance le long de l'axe, plus un malus pour l'écart sur le côté. */
export function voisin<T>(depart: Rect, candidats: { e: T; r: Rect }[], dir: Direction): T | null {
  const cx = depart.left + depart.width / 2
  const cy = depart.top + depart.height / 2
  let meilleur: T | null = null
  let score = Infinity
  for (const { e, r } of candidats) {
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const dx = x - cx
    const dy = y - cy
    let axe: number
    let cote: number
    if (dir === 'droite') [axe, cote] = [dx, dy]
    else if (dir === 'gauche') [axe, cote] = [-dx, dy]
    else if (dir === 'bas') [axe, cote] = [dy, dx]
    else [axe, cote] = [-dy, dx]
    if (axe <= 1) continue
    const s = axe + Math.abs(cote) * 2.2
    if (s < score) {
      score = s
      meilleur = e
    }
  }
  return meilleur
}

/** Après une perte de focus, écarte les boutons déjà tenus au retour (appuyés dans un jeu) jusqu'à ce qu'ils soient relâchés. */
export class FiltreManette {
  private reprise = true
  private retenus = new Set<string>()

  suspendre(): void {
    this.reprise = true
  }

  utilisables(appuyes: string[]): string[] {
    if (this.reprise) this.retenus = new Set(appuyes)
    else for (const b of this.retenus) if (!appuyes.includes(b)) this.retenus.delete(b)
    this.reprise = false
    return appuyes.filter((b) => !this.retenus.has(b))
  }
}
