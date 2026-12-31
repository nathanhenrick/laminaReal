export type Tema = 'auto' | 'claro' | 'escuro'

/** Tema escolhido (claro, escuro ou automático). Fica em cookie para o servidor já renderizar certo. */
export function useTema() {
  return useCookie<Tema>('tema', { default: () => 'auto', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
}
