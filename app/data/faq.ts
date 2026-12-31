export interface Pergunta {
  pergunta: string
  resposta: string
}

/** Perguntas fixas. Horário, endereço e pagamento entram pelas funções, com os dados da empresa. */
export const PERGUNTAS: Pergunta[] = [
  { pergunta: 'Preciso agendar ou posso chegar sem horário?', resposta: 'O ideal é agendar pelo site: a gente confirma pelo WhatsApp em até uma hora, em horário de atendimento. Sem horário marcado, atendemos conforme a cadeira estiver livre.' },
  { pergunta: 'Como remarco ou cancelo meu horário?', resposta: 'Responda a mensagem de confirmação no WhatsApp com pelo menos 2 horas de antecedência. Assim a vaga volta para outra pessoa.' },
  { pergunta: 'E se eu me atrasar?', resposta: 'Avise pelo WhatsApp. Com até 10 minutos de atraso, a gente encaixa. Passando disso, pode ser preciso remarcar para não atrasar quem vem depois.' },
  { pergunta: 'Quanto tempo leva cada serviço?', resposta: 'Depende do serviço: de 20 minutos (risca e penteado) a 70 minutos (corte + barba). A duração de cada um está na página de preços.' },
  { pergunta: 'Posso escolher o barbeiro?', resposta: 'Pode. Cada barbeiro tem uma página com a especialidade dele. No pedido de agendamento, diga com quem quer cortar.' },
  { pergunta: 'Atendem crianças?', resposta: 'Atendemos. Pedimos que um responsável acompanhe os menores de idade.' },
  { pergunta: 'O que acontece com os meus dados do agendamento?', resposta: 'Usamos só nome, WhatsApp e horário para confirmar o seu atendimento, e não usamos para publicidade. Os detalhes estão na Política de Privacidade e Cookies.' },
]
