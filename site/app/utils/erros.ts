interface ErroApi {
  data?: { message?: string; errors?: Record<string, string[]> }
}

export const mensagemDeErro = (erro: unknown) =>
  (erro as ErroApi)?.data?.message ?? 'Não foi possível concluir. Tente novamente.'

/** Erros de validação do Laravel: um texto por campo. */
export function errosPorCampo(erro: unknown): Record<string, string> {
  const erros = (erro as ErroApi)?.data?.errors ?? {}

  return Object.fromEntries(Object.entries(erros).map(([campo, textos]) => [campo.split('.')[0]!, textos[0] ?? '']))
}
