import os
import mysql.connector


def conectar():
    """Abre uma conexão com o banco MySQL configurado no ambiente."""
    configuracao = {
        "host": os.getenv("DB_HOST", "localhost"),
        "port": int(os.getenv("DB_PORT", "3306")),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", ""),
        "database": os.getenv("DB_NAME", "defaultdb"),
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
                SELECT
                    RANK() OVER (ORDER BY `Nota` DESC) AS `Posição`,
                    `Jogador`,
                    `Tema`,
                    `Nota`,
                    `Tempo`
                FROM `tbl_ranking`
                ORDER BY `Nota` DESC, `Tempo` ASC, `Jogador` ASC
                """
            )

            return [
                {
                    "Posição": linha[0],
                    "Jogador": linha[1],
                    "Tema": linha[2],
                    "Nota": linha[3],
                    "Tempo": linha[4],
                }
                for linha in cursor.fetchall()
            ]
        finally:
            cursor.close()
    finally:
        conexao.close()


def salvar_pontuacao(nome, tema, nota, tempo_segundos):
    conexao = conectar()

    try:
        cursor = conexao.cursor()
        try:
            cursor.execute(
                """
                INSERT INTO `tbl_ranking`
                    (`Jogador`, `Tema`, `Nota`, `Tempo`)
                VALUES (%s, %s, %s, %s)
                """,
                (nome, tema, nota, tempo_segundos),
            )
            conexao.commit()
        except Exception:
            conexao.rollback()
            raise
        finally:
            cursor.close()
    finally:
        conexao.close()
