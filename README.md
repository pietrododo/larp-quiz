# LARP Quiz

Quiz web com múltiplos temas e ranking persistente em **MySQL**, com frontend estático em HTML/CSS/JS e backend API em **Flask**.

## Estrutura do projeto

- `FRONTEND/`: páginas (`index.html`, `temas.html`, `quiz.html`, `ranking.html`), estilos (`CSS/`), scripts (`JS/`), ícones/imagens (`assets/`) e bancos de perguntas (`JSON/`).
- `BACKEND/`: API em Flask (`api.py`), camada de acesso ao MySQL (`banco.py`) e dependências (`requirements.txt`).
- `.env.example`: modelo das variáveis de ambiente necessárias.
- `.gitignore`: evita o envio de arquivos sensíveis e temporários.

## Como executar localmente

1. **Banco de dados (MySQL 8.0+ ou MariaDB 10.2+):** crie o banco e a tabela `tbl_ranking` com as colunas `Jogador`, `Tema`, `Nota` e `Tempo`.
2. **Variáveis de ambiente:** copie `.env.example` para `.env` e preencha os dados de conexão do seu MySQL e `FRONTEND_URLS` (para testes locais, ex.: `http://127.0.0.1:5500`).
3. **Instale as dependências do backend:**
   ```bash
   pip install -r BACKEND/requirements.txt
   ```
4. **Inicie a API** (a partir da raiz do projeto):
   ```bash
   python -m BACKEND.api
   ```
   *(Para ambiente de produção com Gunicorn: `gunicorn BACKEND.api:app`.)*
5. **Frontend:** para testar localmente, ajuste a URL da API em `FRONTEND/JS/config.js` e abra `FRONTEND/index.html` com o Live Server ou similar.

## Correções aplicadas

- Correção do import de `banco` em `BACKEND/api.py` para funcionar tanto executado da raiz (`python -m BACKEND.api` / `gunicorn BACKEND.api:app`) quanto de dentro de `BACKEND/`.
- Configuração de `CORS` lendo a variável de ambiente `FRONTEND_URLS` (com fallback para `https://larp-quiz.onrender.com`).
- Modo debug controlado pela variável `FLASK_DEBUG` (desativado por padrão).