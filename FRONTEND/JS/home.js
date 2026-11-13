(async function carregarResumo() {
    const lista = document.getElementById("listaTemas");
    try {
        const resposta = await fetch("JSON/temas.json");
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        const catalogo = await resposta.json();
        const temas = Array.isArray(catalogo.temas) ? catalogo.temas : [];
        const disponiveis = temas.filter((tema) => tema.disponivel && tema.questoes > 0);

        document.getElementById("totalTemas").textContent = temas.length;
        document.getElementById("totalBanco").textContent = disponiveis.reduce((total, tema) => total + tema.questoes, 0);
        lista.replaceChildren();

        disponiveis.forEach((tema) => {
            const item = document.createElement("li");
            const nome = document.createElement("span");
            const total = document.createElement("span");
            nome.textContent = tema.nome;
            total.textContent = `${tema.questoes}/100 perguntas`;
            total.className = "tema-qtd";
            item.append(nome, total);
            lista.append(item);
        });

        if (disponiveis.length === 0) {
            lista.textContent = "Nenhum tema disponível no momento.";
        }
    } catch (erro) {
        console.error("Não foi possível carregar o catálogo de temas:", erro);
        lista.textContent = "Não foi possível carregar os temas. Abra o projeto pelo Live Server.";
    }
})();
