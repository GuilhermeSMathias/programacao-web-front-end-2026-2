// Integração com a Spaceflight News API.

const URL_API = "https://api.spaceflightnewsapi.net/v4/articles/";
const CHAVE_FAVORITOS = "favoritos";

// Elementos da página usados pelo script
const formularioBusca = document.getElementById("formulario-busca");
const campoBusca = document.getElementById("campo-busca");
const mensagemValidacao = document.getElementById("mensagem-validacao");
const mensagemStatus = document.getElementById("mensagem-status");
const areaResultados = document.getElementById("resultados");
const listaFavoritos = document.getElementById("lista-favoritos");
const mensagemFavoritos = document.getElementById("mensagem-favoritos");

// ---------- Busca na API ----------

// Faz a requisição assíncrona (AJAX) e trata os possíveis erros
async function buscarArtigos(termo) {
    const endereco = URL_API + "?search=" + encodeURIComponent(termo) + "&limit=10";

    areaResultados.textContent = "";
    mensagemStatus.textContent = "Carregando...";

    try {
        const resposta = await fetch(endereco);

        // response.ok é falso quando o servidor responde com erro (ex.: 404, 500)
        if (!resposta.ok) {
            mensagemStatus.textContent = "O servidor da API respondeu com erro (" + resposta.status + "). Tente novamente mais tarde.";
            return;
        }

        const dados = await resposta.json();
        mostrarResultados(dados.results);
    } catch (erro) {
        // Cai aqui quando não há internet ou a API não pôde ser acessada
        mensagemStatus.textContent = "Não foi possível conectar à API. Verifique sua conexão com a internet e tente novamente.";
    }
}

// ---------- Exibição dos resultados ----------

function mostrarResultados(artigos) {
    areaResultados.textContent = "";

    if (!Array.isArray(artigos) || artigos.length === 0) {
        mensagemStatus.textContent = "Nenhum resultado encontrado. Tente outro termo.";
        return;
    }

    mensagemStatus.textContent = "";

    for (const artigo of artigos) {
        areaResultados.appendChild(criarCard(artigo));
    }
}

// Monta o card de um artigo. Os textos da API entram com textContent (nunca innerHTML).
function criarCard(artigo) {
    const card = document.createElement("article");
    card.className = "card";

    card.appendChild(criarImagem(artigo));

    const conteudo = document.createElement("div");
    conteudo.className = "card-conteudo";

    const titulo = document.createElement("h3");
    titulo.className = "card-titulo";
    titulo.textContent = artigo.title || "Sem título";
    conteudo.appendChild(titulo);

    const data = document.createElement("span");
    data.className = "card-data";
    data.textContent = formatarData(artigo.published_at);
    conteudo.appendChild(data);

    const resumo = document.createElement("p");
    resumo.className = "card-resumo";
    resumo.textContent = (artigo.summary || "").trim() || "Resumo não disponível.";
    conteudo.appendChild(resumo);

    // Só cria o link se o endereço for http/https
    if (artigo.url && artigo.url.startsWith("http")) {
        const link = document.createElement("a");
        link.href = artigo.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Ler notícia completa";
        conteudo.appendChild(link);
    }

    conteudo.appendChild(criarBotaoFavoritar(artigo));

    card.appendChild(conteudo);
    return card;
}

function criarBotaoFavoritar(artigo) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao-favoritar";
    botao.dataset.id = artigo.id; // usado para achar o botão pelo id do artigo
    botao.textContent = "Favoritar";

    // Se o artigo já estiver salvo, o botão já aparece marcado
    if (ehFavorito(artigo.id)) {
        marcarBotaoComoFavoritado(botao);
    }

    botao.addEventListener("click", function () {
        salvarFavorito(artigo);
        marcarBotaoComoFavoritado(botao);
        listarFavoritos();
    });

    return botao;
}

function marcarBotaoComoFavoritado(botao) {
    botao.textContent = "Favoritado ✓";
    botao.disabled = true;
}

// Retorna a imagem do artigo ou um aviso quando ela não existe / não carrega
function criarImagem(artigo) {
    if (!artigo.image_url) {
        return criarAvisoSemImagem();
    }

    const imagem = document.createElement("img");
    imagem.src = artigo.image_url;
    imagem.alt = artigo.title || "Imagem do artigo";
    imagem.loading = "lazy";

    // Se o endereço da imagem estiver quebrado, troca pelo aviso
    imagem.addEventListener("error", function () {
        imagem.replaceWith(criarAvisoSemImagem());
    });

    return imagem;
}

function criarAvisoSemImagem() {
    const aviso = document.createElement("div");
    aviso.className = "sem-imagem";
    aviso.textContent = "Sem imagem";
    return aviso;
}

// Converte "2026-11-26T17:53:00Z" para "26/11/2026"
function formatarData(textoData) {
    const data = new Date(textoData);

    if (!textoData || isNaN(data.getTime())) {
        return "Data desconhecida";
    }

    return data.toLocaleDateString("pt-BR");
}

// ---------- Favoritos (localStorage) ----------

// Lê a lista salva. Se não houver nada, ou se o conteúdo for um JSON inválido,
// devolve uma lista vazia para a página não quebrar.
function lerFavoritos() {
    try {
        const texto = localStorage.getItem(CHAVE_FAVORITOS);

        if (texto === null) {
            return [];
        }

        const lista = JSON.parse(texto);

        if (Array.isArray(lista)) {
            return lista;
        }

        return [];
    } catch (erro) {
        return [];
    }
}

// O localStorage só guarda texto, por isso a lista é convertida para JSON
function gravarFavoritos(lista) {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista));
}

function ehFavorito(id) {
    const favoritos = lerFavoritos();

    for (const item of favoritos) {
        if (item.id === id) {
            return true;
        }
    }

    return false;
}

// Salva o artigo nos favoritos, sem duplicar (compara pelo id)
function salvarFavorito(artigo) {
    if (ehFavorito(artigo.id)) {
        return;
    }

    const favoritos = lerFavoritos();

    // Guarda só os campos que a página usa
    favoritos.push({
        id: artigo.id,
        title: artigo.title,
        summary: artigo.summary,
        image_url: artigo.image_url,
        url: artigo.url,
        published_at: artigo.published_at
    });

    gravarFavoritos(favoritos);
}

// Remove o favorito pelo id e atualiza a tela
function removerFavorito(id) {
    const favoritos = lerFavoritos();

    // Mantém todos os itens, menos o que tem o id escolhido
    const novaLista = favoritos.filter(function (item) {
        return item.id !== id;
    });

    gravarFavoritos(novaLista);
    listarFavoritos();
    reativarBotaoFavoritar(id);
}

// Se o artigo removido estiver nos resultados da busca, o botão volta a "Favoritar"
function reativarBotaoFavoritar(id) {
    const botoes = areaResultados.querySelectorAll(".botao-favoritar");

    for (const botao of botoes) {
        if (botao.dataset.id === String(id)) {
            botao.textContent = "Favoritar";
            botao.disabled = false;
        }
    }
}

// ---------- Lista "Meus favoritos" ----------

// Mostra na tela todos os favoritos salvos no localStorage
function listarFavoritos() {
    const favoritos = lerFavoritos();

    listaFavoritos.textContent = "";

    if (favoritos.length === 0) {
        mensagemFavoritos.textContent = "Você ainda não tem favoritos.";
        return;
    }

    mensagemFavoritos.textContent = "";

    for (const favorito of favoritos) {
        listaFavoritos.appendChild(criarItemFavorito(favorito));
    }
}

function criarItemFavorito(favorito) {
    const item = document.createElement("li");

    const informacoes = document.createElement("div");
    informacoes.className = "favorito-info";

    // Título com link para a notícia (só se o endereço for http/https)
    let titulo;
    if (favorito.url && favorito.url.startsWith("http")) {
        titulo = document.createElement("a");
        titulo.href = favorito.url;
        titulo.target = "_blank";
        titulo.rel = "noopener noreferrer";
    } else {
        titulo = document.createElement("span");
    }
    titulo.textContent = favorito.title || "Sem título";
    informacoes.appendChild(titulo);

    const data = document.createElement("span");
    data.className = "card-data";
    data.textContent = formatarData(favorito.published_at);
    informacoes.appendChild(data);

    item.appendChild(informacoes);

    const botaoRemover = document.createElement("button");
    botaoRemover.type = "button";
    botaoRemover.textContent = "Remover";
    botaoRemover.addEventListener("click", function () {
        removerFavorito(favorito.id);
    });
    item.appendChild(botaoRemover);

    return item;
}

// ---------- Validação do campo ----------

// Retorna o texto do erro, ou "" (texto vazio) quando o termo é válido.
// O termo já chega sem espaços nas pontas (trim), então "   " vira "".
function validarTermo(termo) {
    if (termo === "") {
        return "Digite um termo para buscar (o campo não pode ficar vazio nem ter só espaços).";
    }

    if (termo.length < 3) {
        return "Digite pelo menos 3 caracteres.";
    }

    return "";
}

function mostrarMensagemValidacao(texto) {
    mensagemValidacao.textContent = texto;
}

function limparMensagemValidacao() {
    mensagemValidacao.textContent = "";
}

// ---------- Eventos ----------

formularioBusca.addEventListener("submit", function (evento) {
    evento.preventDefault(); // impede o recarregamento da página (SPA)

    const termo = campoBusca.value.trim();
    const erro = validarTermo(termo);

    // Entrada inválida: mostra a mensagem e não faz a requisição
    if (erro !== "") {
        mostrarMensagemValidacao(erro);
        campoBusca.focus();
        return;
    }

    limparMensagemValidacao();
    buscarArtigos(termo);
});

// Enquanto o usuário digita, apaga a mensagem assim que a entrada ficar válida
campoBusca.addEventListener("input", function () {
    if (validarTermo(campoBusca.value.trim()) === "") {
        limparMensagemValidacao();
    }
});

// Ao abrir (ou recarregar) a página, mostra os favoritos já salvos
listarFavoritos();
