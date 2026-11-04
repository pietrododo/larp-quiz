let rankingCompleto = [];

async function carregarRanking() {
    try {
        const resposta = await fetch(`${API_URL}/api/ranking`);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar o ranking.");
        }

        rankingCompleto = await resposta.json();
        preencherTemas();
        mostrarRanking();

        document.getElementById("filtroTema").addEventListener("change", mostrarRanking);

    } catch (erro) {
        console.error("Erro ao carregar ranking:", erro);
        mostrarMensagem("Não foi possível carregar o ranking.");
    }
}

function preencherTemas() {
    const filtro = document.getElementById("filtroTema");
    const temas = [...new Set(rankingCompleto.map(jogador => jogador.Tema))];

    temas.sort((a, b) => a.localeCompare(b, "pt-BR"));

    temas.forEach(tema => {
        const opcao = document.createElement("option");
        opcao.value = tema;
        opcao.textContent = tema;
        filtro.appendChild(opcao);
    });
}

function mostrarRanking() {
    const filtro = document.getElementById("filtroTema");
    const tabela = document.getElementById("rankingLista");
    const resumo = document.getElementById("rankingResumo");

    let rankingFiltrado = rankingCompleto;

    if (filtro.value !== "todos") {
        rankingFiltrado = rankingCompleto.filter(jogador => jogador.Tema === filtro.value);
    }

    rankingFiltrado = [...rankingFiltrado].sort((a, b) =>
        Number(b.Nota) - Number(a.Nota) || a.Jogador.localeCompare(b.Jogador, "pt-BR")
    );

    tabela.replaceChildren();

    if (rankingFiltrado.length === 0) {
        resumo.hidden = true;
        mostrarMensagem("Ainda não há pontuações para este tema.");
        return;
    }

    let posicao = 0;
    let notaAnterior = null;

    rankingFiltrado.forEach((jogador, indice) => {
        const linha = document.createElement("tr");
        const celulas = [
            document.createElement("td"),
            document.createElement("td"),
            document.createElement("td"),
            document.createElement("td"),
            document.createElement("td")
        ];

        const nota = Number(jogador.Nota);

        // Jogadores com a mesma nota ficam na mesma posição.
        if (nota !== notaAnterior) {
            posicao = indice + 1;
        }

        celulas[0].textContent = `${posicao}º`;
        celulas[1].textContent = jogador.Jogador;
        celulas[2].textContent = jogador.Tema;
        celulas[3].textContent = nota;
        celulas[4].textContent = jogador.Tempo;

        if (indice < 3) {
            linha.classList.add(`pos-${indice + 1}`);
        }

        linha.append(...celulas);
        tabela.appendChild(linha);
        notaAnterior = nota;
    });

    atualizarResumo(rankingFiltrado);
    resumo.hidden = false;
}

function atualizarResumo(ranking) {
    const notas = ranking.map(jogador => Number(jogador.Nota));
    const jogadores = new Set(ranking.map(jogador => jogador.Jogador));
    const media = notas.reduce((soma, nota) => soma + nota, 0) / notas.length;

    document.getElementById("resAlunos").textContent = jogadores.size;
    document.getElementById("resMedia").textContent = media.toFixed(1).replace(".", ",");
    document.getElementById("resMelhor").textContent = Math.max(...notas);
}

function mostrarMensagem(texto) {
    const tabela = document.getElementById("rankingLista");
    const linha = document.createElement("tr");
    const celula = document.createElement("td");

    celula.colSpan = 4;
    celula.className = "ranking-empty";
    celula.textContent = texto;

    linha.appendChild(celula);
    tabela.appendChild(linha);
}

carregarRanking();
