/** Máscara (44) 99999-0000. Aceita só dígitos, no máximo 11. */
export function mascaraWhatsapp(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11)
  let saida = ''
  if (d.length) saida = `(${d.slice(0, 2)}`
  if (d.length >= 3) saida += `) ${d.slice(2, 7)}`
  if (d.length >= 8) saida += `-${d.slice(7)}`

  return saida
}

export const WHATSAPP_VALIDO = /^\(\d{2}\) 9\d{4}-\d{4}$/

/** Nome: só letras, apóstrofo e espaço único. */
export const limparNome = (valor: string) => valor.replace(/[^A-Za-zÀ-ÿ' ]/g, '').replace(/ {2,}/g, ' ')

export const NOME_VALIDO = /^[A-Za-zÀ-ÿ' ]{3,80}$/

/** Centavos viram "R$ 28" ou "R$ 28,50". */
export function reais(centavos: number): string {
  const inteiro = Math.trunc(centavos / 100)
  const resto = Math.abs(centavos % 100)

  return resto ? `R$ ${inteiro},${String(resto).padStart(2, '0')}` : `R$ ${inteiro}`
}

/** "28,50" (ou "28.5") vira 2850. Vazio ou inválido vira null. */
export function paraCentavos(texto: string): number | null {
  const limpo = texto.trim().replace(/\./g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null

  return Math.round(Number(limpo) * 100)
}

export const centavosParaCampo = (centavos: number) => (centavos / 100).toFixed(2).replace('.', ',')

export const dataIso = (data: Date) =>
  `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`

export function dataPorExtenso(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-')

  return a && m && d ? `${d}/${m}/${a}` : iso
}

/** Horários de 30 em 30 minutos, das 9h às 19h30. */
export const HORARIOS = Array.from({ length: 22 }, (_, i) => {
  const hora = 9 + Math.floor(i / 2)

  return `${String(hora).padStart(2, '0')}:${i % 2 ? '30' : '00'}`
})

export const apenasDigitos = (texto: string) => texto.replace(/\D/g, '')

const NOMES_DIA: Record<string, string> = { segunda: 'Segunda', terca: 'Terça', quarta: 'Quarta', quinta: 'Quinta', sexta: 'Sexta', sabado: 'Sábado', domingo: 'Domingo' }

/** "09:00" vira "9h", "09:30" vira "9h30". */
const hora = (valor?: string | null) => {
  const [h, m] = (valor ?? '').split(':')

  return h ? `${Number(h)}h${m && m !== '00' ? m : ''}` : ''
}

/** Agrupa dias seguidos iguais: "Terça a sexta, 9h às 20h", "Domingo e segunda, fechado". */
export function linhasDeHorario(horarios: Record<string, { aberto: boolean; abre?: string | null; fecha?: string | null } | undefined> | null | undefined): string[] {
  const ordem = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo']
  const texto = (d: string) => {
    const h = horarios?.[d]

    return h?.aberto ? `${hora(h.abre)} às ${hora(h.fecha)}` : 'fechado'
  }
  // Domingo e segunda fecham juntos na vida real: gira a semana para o domingo vir antes da segunda.
  const seq = ['domingo', ...ordem.slice(0, 6)]
  const grupos: { dias: string[]; texto: string }[] = []
  for (const d of seq) {
    const t = texto(d)
    const ultimo = grupos.at(-1)
    if (ultimo && ultimo.texto === t) ultimo.dias.push(d)
    else grupos.push({ dias: [d], texto: t })
  }
  // Fechado primeiro no começo da lista vira o último, como no rodapé da prévia.
  grupos.sort((a, b) => Number(a.texto === 'fechado') - Number(b.texto === 'fechado'))

  return grupos.map(({ dias, texto: t }) => {
    const n = dias.map((d) => NOMES_DIA[d]!)
    const nome = n.length === 1 ? n[0]! : n.length === 2 ? `${n[0]} e ${n[1]!.toLowerCase()}` : `${n[0]} a ${n.at(-1)!.toLowerCase()}`

    return `${nome}, ${t}`
  })
}

export const semArroba = (texto?: string | null) => (texto ?? '').replace(/^@/, '')
