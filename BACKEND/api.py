import os

from flask import Flask, jsonify, request
from flask_cors import CORS

from banco import listar_ranking, salvar_pontuacao

app = Flask(__name__)

# Local development origins by default. Set FRONTEND_URLS on the host
# to the exact public frontend origin when the site is deployed.
origens = os.getenv(
    "FRONTEND_URLS",
    "http://127.0.0.1:5500,http://localhost:5500",
).split(",")
origens = [origem.strip() for origem in origens if origem.strip()]

CORS(app, resources={
    r"/api/*": {
        "origins": "https://larp-quiz.onrender.com"
    }
})


@app.route("/api/ranking", methods=["GET"])
def consultar_ranking():
    try:
        ranking = listar_ranking()
        return jsonify(ranking)
    except Exception:
        app.logger.exception("Erro ao consultar o ranking")
        return jsonify({"erro": "Não foi possível consultar o ranking."}), 500


@app.route("/api/ranking", methods=["POST"])
def registrar_pontuacao():
    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({"erro": "Dados inválidos."}), 400

    nome = dados.get("nome")
    tema = dados.get("tema")
    nota = dados.get("nota")

    if not isinstance(nome, str) or not nome.strip():
        return jsonify({"erro": "Nome inválido."}), 400

    if not isinstance(tema, str) or not tema.strip():
        return jsonify({"erro": "Tema inválido."}), 400

    if type(nota) is not int or not 0 <= nota <= 10:
        return jsonify({"erro": "Nota inválida."}), 400

    try:
        salvar_pontuacao(nome.strip(), tema.strip(), nota)
        return jsonify({"mensagem": "Pontuação registrada!"}), 201
    except Exception:
        app.logger.exception("Erro ao salvar pontuação")
        return jsonify({"erro": "Não foi possível salvar a pontuação."}), 500


if __name__ == "__main__":
    app.run(debug=True)
