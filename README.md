# Lâmina Real

Site da Lâmina Real, barbearia de Umuarama-PR: apresentação, serviços, barbeiros, agendamento pelo site e painel administrativo.

O back-end (API Laravel) fica em outro repositório: [backendLaminaReal](https://github.com/nathanhenrick/backendLaminaReal).

## Tecnologias

- Nuxt 4 (Vue 3), Pinia, three.js, AOS, Bootstrap Icons, Zod e Vitest.
- Rotas `/bff/*` no servidor do Nuxt falam com a API. O token de login fica num cookie `httpOnly`, nunca no navegador.

## Páginas

| Rota | O que é |
|---|---|
| `/` | Início: serviços, barbeiros e agendamento |
| `/barbeiros/[id]` | Perfil de cada barbeiro |
| `/precos` | Preços e pacotes |
| `/galeria` | Galeria de cortes |
| `/sobre` | Sobre a barbearia |
| `/contato` | Contato, horários e mapa |
| `/perguntas-frequentes` | Perguntas frequentes |
| `/privacidade`, `/termos` | Política de Privacidade e Cookies, Termos de uso |
| `/admin` | Painel (login, agendamentos, serviços, barbeiros, empresa e textos) |

## Como rodar

Precisa de Node 20 ou mais novo e da API rodando em `http://localhost:8000`.

```
cd site
npm install
cp .env.example .env
npm run dev   # http://localhost:3000
```

Variáveis em `site/.env`:

| Variável | Para que serve |
|---|---|
| `NUXT_API_BASE_URL` | Endereço da API (`http://localhost:8000/api/v1`) |
| `NUXT_PUBLIC_SITE_URL` | Endereço público do site (canonical e sitemap) |

Se a API estiver fora do ar, o site mostra os dados padrão de `site/app/data/padrao.ts`.

## Comandos

```
npm run dev        # desenvolvimento
npm run build      # build de produção
npm run preview    # abre o build
npm run test       # testes (Vitest)
npm run typecheck  # checagem de tipos
```

## Estrutura

```
site/
  app/
    components/   # seções, cabeçalho, rodapé, UiBotao e componentes do admin
    pages/        # rotas do site e do admin
    data/         # dados padrão, galeria e perguntas frequentes
    assets/css/   # site.css (público), admin.css e main.css
  server/routes/  # BFF e sitemap
  public/img/     # fotos
```

## Pontos de atenção

- **Fotos da galeria:** hoje usa as fotos dos barbeiros. Para fotos reais de cortes, coloque em `site/public/img/galeria/` e edite `site/app/data/galeria.ts`.
- **Mapa:** o iframe do Google só carrega depois do clique em "Ver o mapa" (LGPD).
- **Movimento:** as animações respeitam `prefers-reduced-motion`.
- **Dados da empresa:** CNPJ, telefone e e-mail são fictícios e devem ser trocados no painel.

## Pastas de apoio

Os arquivos `sugestoes-*.html`, `previa.html` e a pasta `img/` na raiz são sugestões de design e a prévia do site. Não fazem parte do site em produção.
