import os
from flask import Flask, jsonify, request
from flask_cors import CORS

if __package__:
    from .banco import listar_ranking, salvar_pontuacao
else:
    from banco import listar_ranking, salvar_pontuacao

app = Flask(__name__)

origens_env = os.getenv("FRONTEND_URLS", "http://127.0.0.1:5500,http://localhost:5500")
origens_permitidas = [o.strip() for o in origens_env.split(",") if o.strip()]

CORS(app, resources={
    r"/api/*": {
        "origins": origens_permitidas
    }
})


@app.route("/api/ranking", methods=["GET"])
def consultar_ranking():
    try:
        return jsonify(listar_ranking())
    except Exception:
        app.logger.exception("Erro ao consultar o ranking")
        return jsonify({
            "erro": "Não foi possível consultar o ranking."
        }), 500


@app.route("/api/ranking", methods=["POST"])
def registrar_pontuacao():
    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({"erro": "Dados inválidos."}), 400

    nome = dados.get("nome")
    tema = dados.get("tema")
    nota = dados.get("nota")
    tempo_segundos = dados.get("tempo_segundos")

    if not isinstance(nome, str) or not nome.strip():
        return jsonify({"erro": "Nome inválido."}), 400

    if not isinstance(tema, str) or not tema.strip():
        return jsonify({"erro": "Tema inválido."}), 400

    if type(nota) is not int or not 0 <= nota <= 20:
        return jsonify({"erro": "Nota inválida."}), 400

    if type(tempo_segundos) is not int or tempo_segundos < 0:
        return jsonify({"erro": "Tempo inválido."}), 400

    try:
        salvar_pontuacao(
            nome.strip(),
            tema.strip(),
            nota,
            tempo_segundos
        )

        return jsonify({
            "mensagem": "Pontuação e tempo registrados!"
        }), 201
    except Exception:
        app.logger.exception("Erro ao salvar pontuação")
        return jsonify({
            "erro": "Não foi possível salvar a pontuação."
        }), 500


if __name__ == "__main__":
    debug_mode = os.getenv("FLASK_DEBUG", "false").lower() in ("1", "true", "yes")
    app.run(debug=debug_mode)
