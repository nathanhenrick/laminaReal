import { describe, expect, it } from 'vitest'
import { limparNome, mascaraWhatsapp, paraCentavos, reais, centavosParaCampo } from '../app/utils/formatar'

describe('formatar', () => {
  it('aplica a máscara do WhatsApp', () => {
    expect(mascaraWhatsapp('44999990000')).toBe('(44) 99999-0000')
    expect(mascaraWhatsapp('4499')).toBe('(44) 99')
    expect(mascaraWhatsapp('abc449999900001234')).toBe('(44) 99999-0000')
  })

  it('limpa o nome', () => {
    expect(limparNome('João  da 3Silva!')).toBe('João da Silva')
  })

  it('converte preços', () => {
    expect(reais(2800)).toBe('R$ 28')
    expect(reais(2850)).toBe('R$ 28,50')
    expect(paraCentavos('28,50')).toBe(2850)
    expect(paraCentavos('abc')).toBeNull()
    expect(centavosParaCampo(2800)).toBe('28,00')
  })
})

import { linhasDeHorario } from '../app/utils/formatar'
import { iconeDoServico } from '../app/utils/servicos'

describe('horários e ícones', () => {
  it('agrupa os dias', () => {
    const aberto = (abre: string, fecha: string) => ({ aberto: true, abre, fecha })
    const h = { segunda: { aberto: false }, terca: aberto('09:00', '20:00'), quarta: aberto('09:00', '20:00'), quinta: aberto('09:00', '20:00'), sexta: aberto('09:00', '20:00'), sabado: aberto('09:00', '18:00'), domingo: { aberto: false } }
    expect(linhasDeHorario(h)).toEqual(['Terça a sexta, 9h às 20h', 'Sábado, 9h às 18h', 'Domingo e segunda, fechado'])
  })

  it('escolhe o ícone pelo nome', () => {
    expect(iconeDoServico('Corte + barba')).toBe('combo')
    expect(iconeDoServico('Degradê')).toBe('maquina')
    expect(iconeDoServico('Barba na navalha')).toBe('navalha')
    expect(iconeDoServico('Barba completa')).toBe('pincel')
  })
})
