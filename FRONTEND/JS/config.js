// Endereço da API do LARP QUIZ.
// No computador, utiliza o Flask local.
// Depois da publicação, substitua o endereço abaixo pelo endereço público da API.
const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? "http://127.0.0.1:5000"
    : "https://SEU-ENDERECO-DA-API.onrender.com";
