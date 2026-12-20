export interface FotoGaleria {
  src: string
  alt: string
  legenda: string
  barbeiro: string
}

/**
 * Fotos da galeria. Para trocar por fotos reais dos cortes: coloque os arquivos em public/img/galeria/
 * e edite esta lista. As fotos abaixo são as dos barbeiros, usadas enquanto não há fotos de cortes.
 */
export const GALERIA: FotoGaleria[] = [
  { src: '/img/parzival-dumble.jpg', alt: 'Parzival Dumble, barbeiro, na cadeira da Lâmina Real', legenda: 'Corte clássico', barbeiro: 'Parzival Dumble' },
  { src: '/img/lancelot-dulac.jpg', alt: 'Lancelot Dulac, barbeiro, na cadeira da Lâmina Real', legenda: 'Degradê', barbeiro: 'Lancelot Dulac' },
  { src: '/img/constantino-medeiros.jpg', alt: 'Constantino Medeiros, barbeiro, na cadeira da Lâmina Real', legenda: 'Barba na navalha', barbeiro: 'Constantino Medeiros' },
]
