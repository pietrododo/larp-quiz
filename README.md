# LARP QUIZ

Projeto de quiz com frontend em HTML, CSS e JavaScript, bancos de perguntas em JSON e API em Python/Flask para o ranking MySQL.

## Estrutura

- `index.html`, `temas.html`, `quiz.html`, `ranking.html`: páginas do site.
- `CSS/`: estilos.
- `JS/`: lógica do frontend e configuração da API.
- `JSON/`: catálogo de temas e bancos de perguntas.
- `BACKEND/`: API Flask e acesso ao MySQL.

## Executar localmente

1. Instale Python e MySQL.
2. Crie o banco `banco_ranking` e a tabela `tbl_ranking` com as colunas `Jogador`, `Tema` e `Nota` (e a chave primária que seu banco já utiliza).
3. Instale as dependências:

   ```bash
   pip install -r BACKEND/requirements.txt
   ```

4. Configure as variáveis de banco de dados no ambiente, ou utilize os padrões locais definidos em `BACKEND/banco.py`.
5. Na raiz do projeto, inicie a API:

   ```bash
   python -m BACKEND.api
   ```

6. Abra `index.html` com Live Server. A configuração local da API está em `JS/config.js`.

## Publicação

Para um serviço web que execute a API a partir da raiz do repositório:

- Build command: `pip install -r BACKEND/requirements.txt`
- Start command: `gunicorn BACKEND.api:app`

Configure no painel da hospedagem as variáveis `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL_CA` (se exigida pelo banco) e `FRONTEND_URLS` (origem exata do site publicado).

Depois de criar o serviço da API, atualize `JS/config.js` com o endereço HTTPS público da API.

**Segurança:** nunca envie senhas, certificados privados ou arquivos `.env` ao GitHub. O endpoint POST atual recebe a pontuação do navegador; antes de usar o ranking como competição pública, implemente validação da partida no servidor, pois dados enviados pelo navegador podem ser alterados.
