# LARP Quiz

Quiz web com múltiplos temas e ranking persistente em **MySQL**, com frontend estático em HTML/CSS/JS e backend API em **Flask**.

> **Status do projeto:** o serviço antigo e o banco de dados hospedados no Render foram desativados e excluídos. Atualmente, o projeto não está online e é executado **apenas em ambiente local**.

## Estrutura do projeto

- `FRONTEND/`: páginas (`index.html`, `temas.html`, `quiz.html`, `ranking.html`), estilos (`CSS/`), scripts (`JS/`), ícones/imagens (`assets/`) e bancos de perguntas (`JSON/`).
- `BACKEND/`: API em Flask (`api.py`), camada de acesso ao MySQL (`banco.py`) e dependências (`requirements.txt`).
- `.env.example`: modelo das variáveis de ambiente necessárias.
- `.gitignore`: evita o envio de arquivos sensíveis e temporários.

## Como executar localmente

1. **Banco de dados (MySQL 8.0+ ou MariaDB 10.2+):**
   Crie o banco (por padrão `defaultdb`, configurável via `DB_NAME` no `.env`) e a tabela `tbl_ranking` com as colunas `Jogador`, `Tema`, `Nota` e `Tempo`.

2. **Variáveis de ambiente:**
   Copie `.env.example` para `.env` e preencha os dados de conexão do seu MySQL e `FRONTEND_URLS` (para testes locais, o padrão já é `http://127.0.0.1:5500,http://localhost:5500`).

3. **Instale as dependências do backend:**
   ```bash
   pip install -r BACKEND/requirements.txt
   ```

4. **Inicie a API** (a partir da raiz do projeto):
   ```bash
   python -m BACKEND.api
   ```
   A API ficará disponível em `http://127.0.0.1:5000`.

5. **Frontend:**
   O arquivo `FRONTEND/JS/config.js` já aponta para `http://127.0.0.1:5000`. Abra `FRONTEND/index.html` usando o **Live Server** (ou servidor estático local na porta `5500`).

## Correções aplicadas

- Remoção das URLs antigas do Render em `FRONTEND/JS/config.js` e no fallback de `CORS` em `BACKEND/api.py`, configurando o projeto para uso local.
- Correção do import de `banco` em `BACKEND/api.py` para funcionar tanto executado da raiz (`python -m BACKEND.api` / `gunicorn BACKEND.api:app`) quanto de dentro de `BACKEND/`.
- Configuração de `CORS` lendo a variável de ambiente `FRONTEND_URLS`.
- Modo debug controlado pela variável `FLASK_DEBUG` (desativado por padrão).