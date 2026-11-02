function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    elemento.className = classe || "";
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

(async function () {
    const parametros = new URLSearchParams(window.location.search);
    const nome = (parametros.get("nome") || localStorage.getItem("larpQuiz_nomeJogador") || "").trim();
    const grade = document.getElementById("gradeTemas");

    if (!nome) {
        window.location.replace("index.html");
        return;
    }

    localStorage.setItem("larpQuiz_nomeJogador", nome);
    document.getElementById("jogadorAtual").textContent = `Olá, ${nome}! Escolha uma categoria abaixo.`;

    try {
        const resposta = await fetch("JSON/temas.json");
        if (!resposta.ok) throw new Error("Erro ao carregar temas");

        const catalogo = await resposta.json();
        const temas = Array.isArray(catalogo.temas) ? catalogo.temas : [];
        const disponiveis = temas.filter(t => t.disponivel && t.questoes > 0);

        document.getElementById("temasDisponiveis").textContent = disponiveis.length;
        document.getElementById("totalCatalogo").textContent = temas.length;

        grade.replaceChildren();

        temas.forEach(tema => {
            const disponivel = tema.disponivel && tema.questoes > 0;
            const percentual = tema.meta_questoes
                ? Math.min(100, Math.round(tema.questoes / tema.meta_questoes * 100))
                : 0;

            const artigo = criarElemento("article", `cartao-tema ${disponivel ? "cartao-disponivel" : "cartao-breve"}`);

            const topo = criarElemento("div", "cartao-tema-topo");
            topo.append(
                criarElemento("span", "tema-simbolo", tema.simbolo || "?"),
                criarElemento("span", `tema-status ${disponivel ? "status-disponivel" : "status-breve"}`, disponivel ? "Disponível" : "Em breve")
            );

            const titulo = criarElemento("h3", "", tema.nome);
            const descricao = criarElemento("p", "cartao-tema-descricao", tema.descricao);

            const dados = criarElemento("div", "tema-progresso-info");
            const contagem = criarElemento("span", "", `${tema.questoes} de ${tema.meta_questoes} perguntas`);

            const barra = criarElemento("span", "tema-progresso-trilho");
            const preenchimento = criarElemento("span", "");
            preenchimento.style.width = `${percentual}%`;
            barra.append(preenchimento);

            dados.append(contagem, barra);
            artigo.append(topo, titulo, descricao, dados);

            if (disponivel) {
                const link = criarElemento("a", "btn btn-primario tema-escolher", "Jogar este tema →");
                link.href = `quiz.html?nome=${encodeURIComponent(nome)}&tema=${encodeURIComponent(tema.id)}`;
                artigo.append(link);
            } else {
                artigo.append(
                    criarElemento("span", "tema-indisponivel", "Banco de perguntas em preparação")
                );
            }

            grade.append(artigo);
        });

    } catch (erro) {
        console.error("Não foi possível carregar os temas:", erro);
        grade.innerHTML = '<p class="estado-carregamento">Não foi possível carregar os temas. Verifique se o projeto está aberto pelo Live Server.</p>';
    }
})();