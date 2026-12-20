export default defineEventHandler((event) => {
  const { public: { siteUrl } } = useRuntimeConfig(event)

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')

  return `# Lâmina Real

> Barbearia em Umuarama-PR, aberta em 2012. Corte clássico, degradê, barba na navalha e pacotes, com agendamento pelo site e confirmação por WhatsApp.

## Páginas

- [Início](${siteUrl}/): serviços, barbeiros e agendamento
- [Preços e pacotes](${siteUrl}/precos): valor e duração de cada serviço
- [Galeria de cortes](${siteUrl}/galeria): fotos de cortes e barbas
- [Sobre a barbearia](${siteUrl}/sobre): história e equipe
- [Contato e como chegar](${siteUrl}/contato): endereço, horário, WhatsApp e mapa
- [Perguntas frequentes](${siteUrl}/perguntas-frequentes): horário, pagamento, agendamento e cancelamento
- [Política de Privacidade e Cookies](${siteUrl}/privacidade)
- [Termos de uso](${siteUrl}/termos)
`
})
