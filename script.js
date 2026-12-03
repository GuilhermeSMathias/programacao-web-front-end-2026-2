const URL_API = "https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json";
const URL_DETALHE = "https://nvd.nist.gov/vuln/detail/";
const LIMITE_RESULTADOS = 10;
const CHAVE_FAVORITOS = "favoritos-kev";

const campoBusca = document.getElementById("campo-busca");
const botaoBusca = document.getElementById("botao-busca");
const mensagemValidacao = document.getElementById("mensagem-validacao");
const mensagemStatus = document.getElementById("mensagem-status");
const areaResultados = document.getElementById("resultados");
const listaFavoritos = document.getElementById("lista-favoritos");
const mensagemFavoritos = document.getElementById("mensagem-favoritos");

botaoBusca.addEventListener("click", function() {
    const termo = campoBusca.value.trim();

    if (termo === "") {
        mensagemValidacao.textContent = "Digite um termo para pesquisar.";
        return;
    }

    mensagemValidacao.textContent = "";

    buscarVulnerabilidades(termo);
});

campoBusca.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        botaoBusca.click();
    }
});

function buscarVulnerabilidades(termo) {
    areaResultados.textContent = "";
    mensagemStatus.textContent = "Carregando...";

    fetch(URL_API)
        .then(function(resposta) {

            if (!resposta.ok) {
                mensagemStatus.textContent = "O servidor da API respondeu com erro (" + resposta.status + "). Tente novamente mais tarde.";
                throw new Error("Erro HTTP: " + resposta.status);
            }

            return resposta.json();
        })
        .then(function(dados) {

            mostrarResultados(filtrarVulnerabilidades(dados.vulnerabilities, termo));

        })
        .catch(function(erro) {

            if (!mensagemStatus.textContent.includes("servidor da API")) {
                mensagemStatus.textContent = "Não foi possível conectar à API. Verifique sua conexão com a internet e tente novamente.";
            }

        });
}

function filtrarVulnerabilidades(vulnerabilidades, termo) {
    if (!Array.isArray(vulnerabilidades)) {
        return [];
    }

    const termoMinusculo = termo.toLowerCase();
    const encontradas = [];

    for (const vulnerabilidade of vulnerabilidades) {
        const texto = [
            vulnerabilidade.cveID,
            vulnerabilidade.vendorProject,
            vulnerabilidade.product,
            vulnerabilidade.vulnerabilityName
        ].join(" ").toLowerCase();

        if (texto.includes(termoMinusculo)) {
            encontradas.push(vulnerabilidade);
        }

        if (encontradas.length === LIMITE_RESULTADOS) {
            break;
        }
    }

    return encontradas;
}

function mostrarResultados(vulnerabilidades) {
    areaResultados.textContent = "";

    if (vulnerabilidades.length === 0) {
        mensagemStatus.textContent = "Nenhum resultado encontrado. Tente outro termo.";
        return;
    }

    mensagemStatus.textContent = "";

    for (const vulnerabilidade of vulnerabilidades) {
        areaResultados.appendChild(criarCard(vulnerabilidade));
    }
}

function criarCard(vulnerabilidade) {
    const card = document.createElement("article");
    card.className = "card";

    const conteudo = document.createElement("div");
    conteudo.className = "card-conteudo";

    const codigo = document.createElement("span");
    codigo.className = "card-cve";
    codigo.textContent = vulnerabilidade.cveID || "CVE desconhecido";
    conteudo.appendChild(codigo);

    const titulo = document.createElement("h3");
    titulo.className = "card-titulo";
    titulo.textContent = vulnerabilidade.vulnerabilityName || "Sem título";
    conteudo.appendChild(titulo);

    const produto = document.createElement("span");
    produto.className = "card-produto";
    produto.textContent = (vulnerabilidade.vendorProject || "?") + " — " + (vulnerabilidade.product || "?");
    conteudo.appendChild(produto);

    const data = document.createElement("span");
    data.className = "card-data";
    data.textContent = "Adicionada ao catálogo em " + formatarData(vulnerabilidade.dateAdded);
    conteudo.appendChild(data);

    const resumo = document.createElement("p");
    resumo.className = "card-resumo";
    resumo.textContent = (vulnerabilidade.shortDescription || "").trim() || "Descrição não disponível.";
    conteudo.appendChild(resumo);

    if (vulnerabilidade.knownRansomwareCampaignUse === "Known") {
        const alerta = document.createElement("span");
        alerta.className = "card-alerta";
        alerta.textContent = "Usada em campanhas de ransomware";
        conteudo.appendChild(alerta);
    }

    if (vulnerabilidade.cveID) {
        const link = document.createElement("a");
        link.href = URL_DETALHE + vulnerabilidade.cveID;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Ver detalhes no NVD";
        conteudo.appendChild(link);
    }

    conteudo.appendChild(criarBotaoFavoritar(vulnerabilidade));

    card.appendChild(conteudo);
    return card;
}

function criarBotaoFavoritar(vulnerabilidade) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao-favoritar";
    botao.dataset.id = vulnerabilidade.cveID;
    botao.textContent = "Favoritar";

    if (ehFavorito(vulnerabilidade.cveID)) {
        marcarBotaoComoFavoritado(botao);
    }

    botao.addEventListener("click", function () {
        salvarFavorito(vulnerabilidade);
        marcarBotaoComoFavoritado(botao);
        listarFavoritos();
    });

    return botao;
}

function marcarBotaoComoFavoritado(botao) {
    botao.textContent = "Favoritado ✓";
    botao.disabled = true;
}

function formatarData(textoData) {
    const data = new Date(textoData + "T00:00:00");

    if (!textoData || isNaN(data.getTime())) {
        return "data desconhecida";
    }

    return data.toLocaleDateString("pt-BR");
}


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

function gravarFavoritos(lista) {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista));
}

function ehFavorito(cveID) {
    const favoritos = lerFavoritos();

    for (const item of favoritos) {
        if (item.cveID === cveID) {
            return true;
        }
    }

    return false;
}

function salvarFavorito(vulnerabilidade) {
    if (ehFavorito(vulnerabilidade.cveID)) {
        return;
    }

    const favoritos = lerFavoritos();

    favoritos.push({
        cveID: vulnerabilidade.cveID,
        vulnerabilityName: vulnerabilidade.vulnerabilityName,
        vendorProject: vulnerabilidade.vendorProject,
        product: vulnerabilidade.product,
        dateAdded: vulnerabilidade.dateAdded
    });

    gravarFavoritos(favoritos);
}

function removerFavorito(cveID) {
    const favoritos = lerFavoritos();

    const novaLista = favoritos.filter(function (item) {
        return item.cveID !== cveID;
    });

    gravarFavoritos(novaLista);
    listarFavoritos();
    reativarBotaoFavoritar(cveID);
}

function reativarBotaoFavoritar(cveID) {
    const botoes = areaResultados.querySelectorAll(".botao-favoritar");

    for (const botao of botoes) {
        if (botao.dataset.id === cveID) {
            botao.textContent = "Favoritar";
            botao.disabled = false;
        }
    }
}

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

    let titulo;
    if (favorito.cveID) {
        titulo = document.createElement("a");
        titulo.href = URL_DETALHE + favorito.cveID;
        titulo.target = "_blank";
        titulo.rel = "noopener noreferrer";
    } else {
        titulo = document.createElement("span");
    }
    titulo.textContent = (favorito.cveID || "") + " — " + (favorito.vulnerabilityName || "Sem título");
    informacoes.appendChild(titulo);

    const detalhes = document.createElement("span");
    detalhes.className = "card-data";
    detalhes.textContent = (favorito.vendorProject || "?") + " — " + (favorito.product || "?") + " · " + formatarData(favorito.dateAdded);
    informacoes.appendChild(detalhes);

    item.appendChild(informacoes);

    const botaoRemover = document.createElement("button");
    botaoRemover.type = "button";
    botaoRemover.textContent = "Remover";
    botaoRemover.addEventListener("click", function () {
        removerFavorito(favorito.cveID);
    });
    item.appendChild(botaoRemover);

    return item;
}

listarFavoritos();
