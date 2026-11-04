let rankingCompleto = [];

async function carregarRanking() {
    try {
        const resposta = await fetch(`${API_URL}/api/ranking`);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP ${resposta.status} ao carregar o ranking.`);
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados)) {
            throw new Error("A API não retornou uma lista válida de pontuações.");
        }

        rankingCompleto = dados;
        preencherTemas();
        mostrarRanking();

        document
            .getElementById("filtroTema")
            .addEventListener("change", mostrarRanking);

    } catch (erro) {
        console.error("Erro ao carregar ranking:", erro);
        mostrarMensagem("Não foi possível carregar o ranking.");
    }
}

// Converte o tempo em segundos para o formato minutos:segundos.
function formatarTempo(segundos) {
    const total = Number(segundos);

    if (!Number.isFinite(total) || total < 0) {
        return "--:--";
    }

    const minutos = Math.floor(total / 60);
    const segundosRestantes = Math.floor(total % 60);

    return `${minutos}:${String(segundosRestantes).padStart(2, "0")}`;
}

function preencherTemas() {
    const filtro = document.getElementById("filtroTema");
    const temas = [
        ...new Set(
            rankingCompleto
                .map(jogador => jogador.Tema)
                .filter(tema => typeof tema === "string" && tema.trim())
        )
    ];

    temas.sort((a, b) => a.localeCompare(b, "pt-BR"));

    // Evita adicionar opções repetidas caso a função seja chamada novamente.
    filtro.replaceChildren(new Option("Todos os temas", "todos"));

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
        rankingFiltrado = rankingCompleto.filter(
            jogador => jogador.Tema === filtro.value
        );
    }

    // Maior nota primeiro; em caso de empate, menor tempo primeiro.
    rankingFiltrado = [...rankingFiltrado].sort((a, b) =>
        Number(b.Nota) - Number(a.Nota) ||
        Number(a.Tempo) - Number(b.Tempo) ||
        String(a.Jogador || "").localeCompare(
            String(b.Jogador || ""),
            "pt-BR"
        )
    );

    tabela.replaceChildren();

    if (rankingFiltrado.length === 0) {
        resumo.hidden = true;

        mostrarMensagem(
            filtro.value === "todos"
                ? "Ainda não há pontuações cadastradas."
                : "Ainda não há pontuações para este tema."
        );
        return;
    }

    let posicao = 0;
    let notaAnterior = null;

    rankingFiltrado.forEach((jogador, indice) => {
        const linha = document.createElement("tr");

        const celulas = Array.from(
            { length: 5 },
            () => document.createElement("td")
        );

        const nota = Number(jogador.Nota);

        // Jogadores com a mesma nota compartilham a posição.
        if (nota !== notaAnterior) {
            posicao = indice + 1;
        }

        celulas[0].textContent = `${posicao}º`;
        celulas[1].textContent = jogador.Jogador || "—";
        celulas[2].textContent = jogador.Tema || "—";
        celulas[3].textContent = Number.isFinite(nota) ? nota : "—";
        celulas[4].textContent = formatarTempo(jogador.Tempo);

        if (posicao <= 3) {
            linha.classList.add(`pos-${posicao}`);
        }

        linha.append(...celulas);
        tabela.appendChild(linha);

        notaAnterior = nota;
    });

    atualizarResumo(rankingFiltrado);
    resumo.hidden = false;
}

function atualizarResumo(ranking) {
    const notas = ranking
        .map(jogador => Number(jogador.Nota))
        .filter(Number.isFinite);

    const jogadores = new Set(
        ranking.map(jogador => jogador.Jogador)
    );

    if (notas.length === 0) {
        document.getElementById("resAlunos").textContent = jogadores.size;
        document.getElementById("resMedia").textContent = "0";
        document.getElementById("resMelhor").textContent = "0";
        return;
    }

    const media =
        notas.reduce((soma, nota) => soma + nota, 0) / notas.length;

    document.getElementById("resAlunos").textContent = jogadores.size;
    document.getElementById("resMedia").textContent =
        media.toFixed(1).replace(".", ",");
    document.getElementById("resMelhor").textContent =
        Math.max(...notas);
}

function mostrarMensagem(texto) {
    const tabela = document.getElementById("rankingLista");
    const resumo = document.getElementById("rankingResumo");

    tabela.replaceChildren();
    resumo.hidden = true;

    const linha = document.createElement("tr");
    const celula = document.createElement("td");

    // A tabela possui cinco colunas.
    celula.colSpan = 5;
    celula.className = "ranking-empty";
    celula.textContent = texto;

    linha.appendChild(celula);
    tabela.appendChild(linha);
}

carregarRanking();