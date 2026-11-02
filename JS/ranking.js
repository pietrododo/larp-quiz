async function carregarRanking() {

    try {

        const resposta = await fetch(
            `${API_URL}/api/ranking`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao carregar o ranking!");
        }

        const ranking = await resposta.json();

        const tabela = document.getElementById("rankingLista");
        const resumo = document.getElementById("rankingResumo");

        tabela.replaceChildren();

        if (ranking.length === 0) {

            const linha = document.createElement("tr");
            const celula = document.createElement("td");

            celula.colSpan = 4;
            celula.textContent = "Ainda não há pontuações.";

            linha.appendChild(celula);
            tabela.appendChild(linha);

            resumo.hidden = true;

            return;
        }

        ranking.forEach((jogador, indice) => {

            const linha = document.createElement("tr");

            const posicao = document.createElement("td");
            const nome = document.createElement("td");
            const tema = document.createElement("td");
            const nota = document.createElement("td");

            posicao.textContent = `${Number(jogador["posicao"])}º`;
            nome.textContent = jogador["Jogador"];
            tema.textContent = jogador["Tema"];
            nota.textContent = jogador["Nota"];

            if (indice < 3) {
                linha.classList.add(`pos-${indice + 1}`);
            }

            linha.append(posicao, nome, tema, nota);

            tabela.appendChild(linha);

        });

        const notas = ranking.map(jogador => Number(jogador["Nota"]));

        const media = notas.reduce((soma, valor) => soma + valor, 0) / notas.length;

        const jogadoresUnicos = new Set(
            ranking.map(jogador => jogador["Jogador"])
        ).size;

        document.getElementById("resAlunos").textContent = jogadoresUnicos;

        document.getElementById("resMedia").textContent = media.toFixed(1).replace(".", ",");

        document.getElementById("resMelhor").textContent = Math.max(...notas);

        resumo.hidden = false;

    } catch (erro) {

        console.error("Erro:", erro);

    }
}

carregarRanking();