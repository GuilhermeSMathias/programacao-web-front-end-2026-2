# Especificações — Integração com a Spaceflight News API

## Objetivo
Integrar uma API pública JSON, pelo lado do cliente e com AJAX (`fetch`), à página
estática existente (`index.html` + `style.css`). O usuário pode buscar artigos,
marcar resultados como favoritos e ver a lista de favoritos salva no navegador
(`localStorage`), tudo na mesma página (SPA).

## API e endpoint
- API: Spaceflight News API v4 — https://api.spaceflightnewsapi.net/v4/docs/
- Sem autenticação, HTTPS, CORS liberado (`access-control-allow-origin: *`, verificado na Etapa 1).
- Busca: `GET https://api.spaceflightnewsapi.net/v4/articles/?search=TERMO&limit=10`
- Campos usados de cada item em `results`: `id`, `title`, `summary`, `image_url`, `url`, `published_at`.

## Regra de "só acrescentar"
- Nenhuma linha existente de `index.html` e `style.css` pode ser alterada ou apagada.
- Permitido acrescentar em `index.html`:
  - uma `<link rel="stylesheet" href="api.css">` dentro do `<head>`;
  - uma `<section id="busca-api">` logo depois da `<div class="pai">`;
  - `<script src="script.js"></script>` antes de `</body>`.
- Arquivos novos permitidos: `script.js` e `api.css`.
- `style.css` NÃO é modificado.
- No `api.css`, todos os seletores começam com `#busca-api` e neutralizam estilos globais
  herdados do `style.css` (`ul`, `ul li` com ícone de fundo, `h1`, `hr`, `button`).
- Verificação ao final de cada etapa: `git diff index.html style.css`
  (apenas linhas `+` em `index.html`; nenhuma diferença em `style.css`).

## Requisitos
1. **Busca**: campo de texto + botão "Buscar"; termo enviado no parâmetro `search`
   com `encodeURIComponent`; resultados em cards na mesma página.
2. **Salvar favoritos**: botão "Favoritar" em cada card; salvo no `localStorage`
   (chave `favoritos`, JSON), sem duplicados (comparar por `id`).
3. **Listar favoritos**: área "Meus favoritos" com os itens salvos, mantidos após
   recarregar a página, com botão para remover cada um.
4. **SPA**: sem redirecionamento/recarregamento; `event.preventDefault()` no formulário;
   interface atualizada via DOM.
5. **AJAX**: `fetch` assíncrono; "Carregando..." durante a busca; mensagens amigáveis para
   erro de rede/servidor e para busca sem resultados.
6. **Validação**: bloquear campo vazio, só espaços (`trim()`) ou menos de 3 caracteres.
7. **Mensagem de validação**: na página, perto do campo (sem `alert`), apagada quando a
   entrada ficar válida.

## Regras de código
- Apenas HTML, CSS e JavaScript puro, nível iniciante, nomes em português.
- Funções pequenas: `buscarArtigos`, `mostrarResultados`, `salvarFavorito`,
  `listarFavoritos`, `removerFavorito` etc.
- Tratar: falha de rede, `response.ok` falso, lista vazia, item sem imagem,
  `localStorage` vazio ou com JSON inválido (`try/catch` no `JSON.parse`).
- Textos da API inseridos com `textContent` (nunca `innerHTML`).
- Comentar só as partes importantes. Não inventar funcionalidades extras.
- Sem `git commit`, `git push` ou troca de branch sem autorização.

## Etapas
1. Verificar a API (curl), criar este arquivo e mostrar o plano.
2. Acrescentar `<section id="busca-api">` (formulário, mensagens, resultados, favoritos),
   `api.css` e as tags `<link>`/`<script>`.
3. Busca com `fetch` e exibição dos resultados.
4. Validação do campo e mensagens.
5. Salvar favoritos no `localStorage`.
6. Listar e remover favoritos, carregando a lista ao abrir a página.

Cada etapa só começa após confirmação do usuário. Reler este arquivo no início de cada etapa.

## Critérios de aceite
- `git diff index.html style.css` mostra só adições em `index.html` e nada em `style.css`.
- Buscar "mars" mostra até 10 cards com imagem (ou aviso "sem imagem"), título, data,
  resumo e link para a notícia original.
- Buscar "", "   " ou "ab" não faz requisição e mostra mensagem perto do campo;
  a mensagem some ao digitar um termo válido.
- "Carregando..." aparece durante a requisição.
- Sem internet / erro do servidor → mensagem amigável de erro.
- Termo sem resultados (ex.: "xyzxyzxyz") → mensagem "Nenhum resultado encontrado".
- "Favoritar" salva no `localStorage` (chave `favoritos`) sem duplicar o mesmo `id`.
- "Meus favoritos" aparece preenchida após recarregar a página; "Remover" apaga o item
  da tela e do `localStorage`.
- `localStorage` com JSON inválido não quebra a página (lista tratada como vazia).
- A página nunca recarrega ao enviar o formulário.
- Os estilos dos cards de preço originais continuam iguais.
