import type { IconeServico } from '~/types'

const ICONES: IconeServico[] = ['tesoura', 'maquina', 'navalha', 'pente', 'pincel']

const simples = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** A API não guarda ícone: escolhe pelo nome do serviço; sem pista, alterna pela posição. */
export function iconeDoServico(nome: string, posicao = 0): IconeServico {
  const n = simples(nome)

  if (n.includes('+') || (n.includes('corte') && n.includes('barba'))) return 'combo'
  if (/degrad|maquina|raspad|zero/.test(n)) return 'maquina'
  if (/navalha/.test(n)) return 'navalha'
  if (/risca|penteado|pente|pomada/.test(n)) return 'pente'
  if (/barba/.test(n)) return 'pincel'
  if (/corte|tesoura|cabelo/.test(n)) return 'tesoura'

  return ICONES[posicao % ICONES.length]!
}
