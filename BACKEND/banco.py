import os
import mysql.connector


def conectar():
    if os.getenv("RENDER") == "true":
        obrigatorias = [
            "DB_HOST",
            "DB_USER",
            "DB_PASSWORD",
            "DB_NAME"
        ]

        faltando = [
            nome for nome in obrigatorias
            if not os.getenv(nome)
        ]

        if faltando:
            raise RuntimeError(
                "Variáveis do banco não configuradas: "
                + ", ".join(faltando)
            )

    configuracao = {
        "host": os.getenv("DB_HOST", "localhost"),
        "port": int(os.getenv("DB_PORT", "3306")),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", ""),
        "database": os.getenv("DB_NAME", "banco_ranking"),
        "connection_timeout": 10
    }

    certificado = os.getenv("DB_SSL_CA")

    if certificado:
        configuracao["ssl_ca"] = certificado
        configuracao["ssl_verify_cert"] = True

    return mysql.connector.connect(**configuracao)


def listar_ranking():
    conexao = conectar()

    try:
        cursor = conexao.cursor()
        try:
            cursor.execute(
                """
                SELECT RANK() OVER (ORDER BY Nota DESC) AS `Posição`,
                       Jogador, Tema, Nota
                FROM tbl_ranking
                ORDER BY Nota DESC, Jogador ASC
                """
            )

            tabela = cursor.fetchall()
            ranking = []

            for linha in tabela:
                jogador = {
                    "Posição": linha[0],
                    "Jogador": linha[1],
                    "Tema": linha[2],
                    "Nota": linha[3],
                }
                ranking.append(jogador)

            return ranking
        finally:
            cursor.close()
    finally:
        conexao.close()


def salvar_pontuacao(nome, tema, nota):
    conexao = conectar()

    try:
        cursor = conexao.cursor()
        try:
            cursor.execute(
                """
                INSERT INTO tbl_ranking (Jogador, Tema, Nota)
                VALUES (%s, %s, %s)
                """,
                (nome, tema, nota),
            )
            conexao.commit()
        except Exception:
            conexao.rollback()
            raise
        finally:
            cursor.close()
    finally:
        conexao.close()
