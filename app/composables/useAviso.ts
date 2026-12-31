import { toast } from 'vue3-toastify'

export function useAviso() {
  return {
    sucesso: (texto: string) => toast.success(texto),
    erro: (texto: string) => toast.error(texto, { autoClose: 6000 }),
    async confirmar(titulo: string, texto: string) {
      const { default: Swal } = await import('sweetalert2')
      const resposta = await Swal.fire({
        title: titulo,
        text: texto,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sim, excluir',
        cancelButtonText: 'Cancelar',
        buttonsStyling: false,
        customClass: { popup: 'painel-alerta' },
        focusCancel: true,
      })

      return resposta.isConfirmed
    },
  }
}
