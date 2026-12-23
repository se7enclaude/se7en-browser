/* Navigation façon console dans l'interface du navigateur (pas dans les pages web) :
 * - flèches du clavier : passent d'un bouton à son voisin le plus proche dans la direction (quand le focus est
 *   sur un bouton, jamais dans un champ de saisie, un menu ou une liste qui gère déjà ses flèches) ;
 * - manette (API Gamepad, boutons standard) : croix / stick gauche = se déplacer, A = valider, B = retour (Échap),
 *   LB / RB = onglet précédent / suivant. Seulement quand l'interface a le focus : une manette utilisée dans un jeu
 *   (autre fenêtre, ou jeu ouvert dans une page web) ne doit rien cliquer ici. Sans focus, la boucle est arrêtée. */
import { useEffect, useRef, useState } from 'react'
import type { EtatOnglets } from '../../shared/onglets'
import { FiltreManette, voisin, type Direction } from '../../shared/navigationSpatiale'


const FOCUSABLES = 'button:not(:disabled), a[href], input:not([type=hidden]):not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])'

function visible(e: HTMLElement): boolean {
  const r = e.getBoundingClientRect()
  if (r.width < 2 || r.height < 2) return false
  if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false
  return getComputedStyle(e).visibility !== 'hidden'
}

function deplacer(dir: Direction): boolean {
  const actif = document.activeElement as HTMLElement | null
  // dans une fenêtre posée par-dessus (menu, fiche), on reste dedans
  const portee = (actif?.closest('[role=dialog], .accueil, .menu-verre') as HTMLElement | null) ?? document.querySelector('.accueil') ?? document.body
  const candidats = [...portee.querySelectorAll<HTMLElement>(FOCUSABLES)].filter((e) => e !== actif && visible(e)).map((e) => ({ e, r: e.getBoundingClientRect() }))
  if (!candidats.length) return false
  const depart = actif && actif !== document.body && portee.contains(actif) ? actif.getBoundingClientRect() : new DOMRect(innerWidth / 2, 0, 0, 0)
  const cible = voisin(depart, candidats, dir) ?? (actif === document.body ? candidats[0].e : null)
  if (!cible) return false
  cible.focus({ preventScroll: false })
  cible.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  return true
}

const FLECHES: Record<string, Direction> = { ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite' }

/** Les flèches déplacent le focus seulement depuis un bouton « libre » (pas un menu, une liste, des segments…). */
function flechesLibres(e: Element | null): boolean {
  if (!(e instanceof HTMLButtonElement || (e instanceof HTMLElement && e.getAttribute('role') === 'button'))) return false
  return !e.closest('[role=menu], [role=listbox], [role=tablist], [role=radiogroup], .menu-verre, .segments, .zone-widgets, [data-fleches]')
}

function envoyerTouche(key: string): void {
  const cible = (document.activeElement as HTMLElement | null) ?? document.body
  const init = { key, code: key, bubbles: true, cancelable: true }
  cible.dispatchEvent(new KeyboardEvent('keydown', init))
}

// boutons standard : 0 A, 1 B, 4 LB, 5 RB, 12-15 croix
const BOUTONS: Record<number, string> = { 0: 'a', 1: 'b', 4: 'lb', 5: 'rb', 12: 'haut', 13: 'bas', 14: 'gauche', 15: 'droite' }

function manettes(): Gamepad[] {
  return navigator.getGamepads ? [...navigator.getGamepads()].filter((g): g is Gamepad => !!g) : []
}

/** Renvoie vrai quand la manette pilote l'interface (branchée, et l'interface a le focus). */
export function useManette(etat: EtatOnglets): boolean {
  const etatRef = useRef(etat)
  etatRef.current = etat
  const [branchee, setBranchee] = useState(false)

  // flèches du clavier
  useEffect(() => {
    const touche = (e: KeyboardEvent): void => {
      const dir = FLECHES[e.key]
      if (!dir || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return
      if (!flechesLibres(document.activeElement)) return
      if (deplacer(dir)) e.preventDefault()
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [])

  // manette
  useEffect(() => {
    let boucle = 0
    const filtre = new FiltreManette()
    let avant: Record<string, boolean> = {}
    let repete = 0
    const ongletVoisin = (sens: 1 | -1): void => {
      const { actifId, sessionActive } = etatRef.current
      // prioritaires d'abord (comme à l'écran), puis les onglets de la session en cours
      const onglets = [...etatRef.current.onglets.filter((o) => o.prioritaire), ...etatRef.current.onglets.filter((o) => !o.prioritaire && o.session === sessionActive)]
      if (!onglets.length) return
      const i = Math.max(0, onglets.findIndex((o) => o.id === actifId))
      const o = onglets[(i + sens + onglets.length) % onglets.length]
      window.se7en.onglets.activer(o.id)
    }
    const tour = (t: number): void => {
      const pads = manettes()
      if (!pads.length || !document.hasFocus()) {
        suspendre()
        return
      }
      const maintenant: Record<string, boolean> = {}
      for (const g of pads) {
        for (const [i, nom] of Object.entries(BOUTONS)) if (g.buttons[Number(i)]?.pressed) maintenant[nom] = true
        const [ax = 0, ay = 0] = g.axes
        if (ax < -0.55) maintenant.gauche = true
        if (ax > 0.55) maintenant.droite = true
        if (ay < -0.55) maintenant.haut = true
        if (ay > 0.55) maintenant.bas = true
      }
      for (const nom of filtre.utilisables(Object.keys(maintenant))) {
        const nouveau = !avant[nom]
        const dir = nom === 'haut' || nom === 'bas' || nom === 'gauche' || nom === 'droite' ? (nom as Direction) : null
        // une direction maintenue se répète (comme une touche du clavier)
        if (dir && (nouveau || t > repete)) {
          deplacer(dir)
          repete = t + (nouveau ? 380 : 130)
        } else if (nouveau) {
          if (nom === 'a') {
            const e = document.activeElement as HTMLElement | null
            if (e && e !== document.body) e.click()
          } else if (nom === 'b') envoyerTouche('Escape')
          else if (nom === 'lb') ongletVoisin(-1)
          else if (nom === 'rb') ongletVoisin(1)
        }
      }
      avant = maintenant
      boucle = requestAnimationFrame(tour)
    }
    /** Arrête d'écouter ; au retour, les boutons encore tenus ne comptent pas tant qu'ils n'ont pas été relâchés. */
    const suspendre = (): void => {
      cancelAnimationFrame(boucle)
      boucle = 0
      avant = {}
      filtre.suspendre()
      setBranchee(false)
    }
    const demarrer = (): void => {
      if (!manettes().length || !document.hasFocus()) return
      setBranchee(true)
      if (!boucle) boucle = requestAnimationFrame(tour)
    }
    const arreter = (): void => {
      if (!manettes().length) suspendre()
    }
    window.addEventListener('gamepadconnected', demarrer)
    window.addEventListener('gamepaddisconnected', arreter)
    window.addEventListener('focus', demarrer)
    window.addEventListener('blur', suspendre)
    demarrer()
    return () => {
      window.removeEventListener('gamepadconnected', demarrer)
      window.removeEventListener('gamepaddisconnected', arreter)
      window.removeEventListener('focus', demarrer)
      window.removeEventListener('blur', suspendre)
      cancelAnimationFrame(boucle)
    }
  }, [])

  return branchee
}
