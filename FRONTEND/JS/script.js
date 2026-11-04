const PERGUNTAS_POR_RODADA = 20;
let inicioQuiz = Date.now();
let relogio = null;

inicializarQuiz();

async function inicializarQuiz() {
    const resultado = document.getElementById("resultado");
    const botaoFinalizar = document.getElementById("finalizarQuiz");
    const saudacaoJogador = document.getElementById("saudacaoJogador");
    const parametros = new URLSearchParams(window.location.search);
    const nomeJogador = (parametros.get("nome") || localStorage.getItem("larpQuiz_nomeJogador") || "").trim();
    const idTema = (parametros.get("tema") || "").trim();

    if (!nomeJogador) {
        window.location.replace("index.html");
        return;
    }

    if (!idTema) {
        window.location.replace(`temas.html?nome=${encodeURIComponent(nomeJogador)}`);
        return;
    }

    localStorage.setItem("larpQuiz_nomeJogador", nomeJogador);
    saudacaoJogador.textContent = `Boa sorte, ${nomeJogador}!`;
    saudacaoJogador.hidden = false;
    document.getElementById("voltarTemas").href = `temas.html?nome=${encodeURIComponent(nomeJogador)}`;

    try {
        const respostaCatalogo = await fetch("JSON/temas.json");
        if (!respostaCatalogo.ok) throw new Error("Não foi possível carregar o catálogo de temas.");

        const catalogo = await respostaCatalogo.json();
        const tema = catalogo.temas.find((item) => item.id === idTema);

        if (!tema || !tema.disponivel) {
            throw new Error("Esse tema ainda não está disponível.");
        }

        document.getElementById("temaQuizAtual").textContent = tema.nome;
        document.title = `LARP QUIZ — ${tema.nome}`;

        const respostaBanco = await fetch(`JSON/${tema.arquivo}`);
        if (!respostaBanco.ok) throw new Error(`Não foi possível carregar o banco de ${tema.nome}.`);

        const banco = await respostaBanco.json();

        if (!Array.isArray(banco.perguntas) || banco.perguntas.length === 0) {
            throw new Error("Este tema ainda não possui perguntas cadastradas.");
        }

        const perguntasSelecionadas = embaralhar([...banco.perguntas]).slice(0, PERGUNTAS_POR_RODADA);
        const listaQuestoes = document.getElementById("listaQuestoes");

        perguntasSelecionadas.forEach((questao, indice) => {
            renderizarPergunta(questao, indice + 1, listaQuestoes);
        });

        const total = perguntasSelecionadas.length;

        document.getElementById("progressoTexto").textContent = `0 de ${total} respondidas`;
        botaoFinalizar.disabled = false;
        botaoFinalizar.textContent = "Finalizar quiz";

        document.addEventListener("change", () => atualizarProgresso(total));

        iniciarCronometro();

        botaoFinalizar.addEventListener("click", async () => {
            await finalizarQuiz(
                perguntasSelecionadas,
                resultado,
                botaoFinalizar,
                nomeJogador,
                tema,
                
            );
        });

    } catch (erro) {
        console.error("Erro ao iniciar o LARP QUIZ:", erro);

        resultado.textContent = `${erro.message} Volte à seleção de temas e escolha outra categoria.`;
        resultado.classList.add("erro");

        botaoFinalizar.disabled = true;
        botaoFinalizar.textContent = "Quiz indisponível";
    }
}

function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;

    return `${minutos}:${String(segundosRestantes).padStart(2, "0")}`;
}

function iniciarCronometro() {
    const el = document.getElementById("cronometro");

    inicioQuiz = Date.now();

    relogio = setInterval(() => {
        const segundos = Math.floor((Date.now() - inicioQuiz) / 1000);

        if (el) el.textContent = formatarTempo(segundos);
    }, 1000);
}

function embaralhar(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }

    return lista;
}

function renderizarPergunta(questao, numero, recipiente) {
    const secao = document.createElement("section");
    secao.className = "questao";
    secao.setAttribute("aria-label", `Pergunta ${numero}`);

    const numeroEl = document.createElement("span");
    numeroEl.className = "questao-num";
    numeroEl.setAttribute("aria-hidden", "true");
    numeroEl.textContent = String(numero).padStart(2, "0");

    const corpo = document.createElement("div");
    corpo.className = "questao-corpo";

    const tema = document.createElement("p");
    tema.className = "questao-tema";
    tema.dataset.tema = questao.tema || "";
    tema.textContent = questao.tema || "";

    const titulo = document.createElement("h2");
    titulo.textContent = questao.pergunta;

    const grupoOpcoes = document.createElement("div");
    grupoOpcoes.className = "options-group";

    const letras = ["A", "B", "C", "D"];

    questao.opcoes.forEach((opcao, indiceOpcao) => {
        const idOpcao = `p${numero}-op${indiceOpcao + 1}`;

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.id = idOpcao;
        radio.name = `pergunta-${numero}`;
        radio.value = String(indiceOpcao);
        radio.required = true;

        const label = document.createElement("label");
        label.htmlFor = idOpcao;
        label.className = "option-btn";

        const indicador = document.createElement("span");
        indicador.className = "indicator";
        indicador.textContent = letras[indiceOpcao] || String(indiceOpcao + 1);

        const textoOpcao = document.createElement("span");
        textoOpcao.textContent = opcao;

        label.append(indicador, textoOpcao);
        grupoOpcoes.append(radio, label);
    });

    corpo.append(tema, titulo, grupoOpcoes);
    secao.append(numeroEl, corpo);
    recipiente.append(secao);
}

function pintarGabarito(numero, questao, selecionada) {
    const certa = document.getElementById(`p${numero}-op${questao.resposta_correta + 1}`);

    certa?.nextElementSibling?.classList.add("certa");

    if (selecionada && Number(selecionada.value) !== questao.resposta_correta) {
        selecionada.nextElementSibling?.classList.add("errada");
    }
}

function atualizarProgresso(total) {
    const respondidas = new Set(
        [...document.querySelectorAll('.options-group input[type="radio"]:checked')].map((radio) => radio.name),
    ).size;

    const texto = document.getElementById("progressoTexto");
    const barra = document.getElementById("progressoBarra");

    if (texto) texto.textContent = `${respondidas} de ${total} respondidas`;
    if (barra) barra.style.width = `${(respondidas / total) * 100}%`;
}

// FINALIZAÇÃO DO QUIZ E ENVIO DA PONTUAÇÃO

async function finalizarQuiz(perguntas, elementoResultado, botaoFinalizar, nomeJogador, tema) {
    let acertos = 0;
    let respondidas = 0;

    const erradas = [];

    perguntas.forEach((questao, indice) => {
        const numero = indice + 1;

        const selecionada = document.querySelector(
            `input[name="pergunta-${numero}"]:checked`
        );

        if (selecionada) {
            respondidas++;

            if (Number(selecionada.value) === questao.resposta_correta) {
                acertos++;
            } else {
                erradas.push(numero);
            }
        }
    });

    if (respondidas !== perguntas.length) {
        elementoResultado.classList.remove("erro");

        elementoResultado.textContent =
            `Você respondeu ${respondidas} de ${perguntas.length} perguntas. Responda às ${perguntas.length - respondidas} restantes antes de finalizar.`;

        return;
    }

    // Impede o envio duplicado da pontuação.
    botaoFinalizar.disabled = true;

    // Calcula o tempo uma única vez e para o cronômetro.
    const tempoSegundos = Math.floor((Date.now() - inicioQuiz) / 1000);
    const tempoFormatado = formatarTempo(tempoSegundos);
    clearInterval(relogio);

    // Envia a pontuação e o tempo em segundos para a API Python.
    const pontuacaoSalva = await enviarPontuacao(
        nomeJogador,
        tema.nome,
        acertos,
        tempoSegundos
    );

    perguntas.forEach((questao, indice) => {
        const numero = indice + 1;

        pintarGabarito(
            numero,
            questao,
            document.querySelector(`input[name="pergunta-${numero}"]:checked`)
        );
    });

    const porcentagem = Math.round((acertos / perguntas.length) * 100);
    

    const titulo = document.createElement("h2");
    titulo.textContent = "Desafio concluído!";

    const nota = document.createElement("p");
    nota.className = "nota";
    nota.append(String(acertos));

    const notaTotal = document.createElement("small");
    notaTotal.textContent = `/${perguntas.length}`;

    nota.append(notaTotal);

    const mensagem = document.createElement("p");
    mensagem.className = "resultado-msg";

    mensagem.textContent = acertos === perguntas.length
        ? "Pontuação perfeita!"
        : acertos >= Math.ceil(perguntas.length * 0.7)
            ? "Mandou bem! Você mostrou que domina boa parte do conteúdo."
            : acertos >= Math.ceil(perguntas.length * 0.5)
                ? "Bom começo! Revise as questões destacadas e tente novamente."
                : "Continue praticando: uma nova rodada pode melhorar sua pontuação.";

    const listaTemas = document.createElement("ul");
    listaTemas.className = "por-tema";

    const registro = document.createElement("li");

    const nomeTema = document.createElement("span");
    nomeTema.textContent = tema.nome;

    const trilho = document.createElement("span");
    trilho.className = "tema-barra";

    const preenchimento = document.createElement("span");
    preenchimento.style.width = `${porcentagem}%`;

    trilho.append(preenchimento);

    const valor = document.createElement("span");
    valor.className = "tema-valor";
    valor.textContent = `${acertos}/${perguntas.length}`;

    registro.append(nomeTema, trilho, valor);
    listaTemas.append(registro);

    const meta = document.createElement("p");
    meta.className = "resultado-meta";

    meta.textContent =
        `Tema: ${tema.nome}. Tempo: ${tempoFormatado}. O gabarito está marcado nas questões acima.`;

    const pontuacao = document.createElement("p");

    pontuacao.textContent =
        `Você acertou ${acertos} de ${perguntas.length} perguntas (${porcentagem}%).`;

    // Mensagem sobre o envio ao banco de dados.
    const statusEnvio = document.createElement("p");

    statusEnvio.className = pontuacaoSalva ? "msg-ok" : "msg-erro";

    statusEnvio.textContent = pontuacaoSalva
        ? "Pontuação salva no ranking!"
        : "Não foi possível salvar sua pontuação. Verifique se a API está funcionando.";

    const erros = document.createElement("p");

    erros.className = erradas.length ? "msg-erro" : "msg-ok";

    erros.textContent = erradas.length
        ? `${erradas.length === 1 ? "Questão errada" : "Questões erradas"}: ${erradas.join(", ")}`
        : "Incrível! Você acertou todas as perguntas!";

    localStorage.setItem("larpQuiz_acertos", acertos);
    localStorage.setItem("larpQuiz_temaNome", tema.nome);

    localStorage.setItem("larpQuiz_resultadoAtual", JSON.stringify({
        nome: nomeJogador,
        tema: tema.nome,
        temaId: tema.id,
        acertos,
        total: perguntas.length,
        porcentagem,
        tempo: tempoFormatado,
        tempoSegundos,
        data: new Date().toISOString(),
    }));

    const botaoRanking = document.createElement("button");

    botaoRanking.type = "button";
    botaoRanking.textContent = "Ver ranking";
    botaoRanking.className = "btn btn-primario";

    botaoRanking.addEventListener("click", () => {
        window.location.href = "ranking.html";
    });

    elementoResultado.classList.remove("erro");

    elementoResultado.replaceChildren(
        titulo,
        nota,
        mensagem,
        pontuacao,
        statusEnvio,
        erros,
        listaTemas,
        meta,
        botaoRanking
    );

    document.querySelectorAll('.options-group input[type="radio"]').forEach((radio) => {
        radio.disabled = true;
    });

    botaoFinalizar.disabled = true;
    botaoFinalizar.textContent = "Quiz finalizado";

    elementoResultado.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// ENVIO DA PONTUAÇÃO PARA A API PYTHON

async function enviarPontuacao(nome, tema, nota, tempoSegundos) {
    try {
        const resposta = await fetch(`${API_URL}/api/ranking`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome,
                tema,
                nota,
                tempo_segundos: tempoSegundos
            })
        });

        return resposta.ok;

    } catch (erro) {
        console.error("Erro ao enviar pontuação:", erro);
        return false;
    }
}
