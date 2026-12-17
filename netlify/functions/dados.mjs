const express = require('express');
const path = require('path');
const app = express();

// Permite ler JSON enviado pelo HTTP Transmitter do Build Logic
app.use(express.json());
app.use(express.static('public'));

// Armazena o último valor recebido do jogo e o valor que o jogo vai ler
let ultimoDadoDoJogo = "Nenhum dado recebido ainda";
let comandoParaOJogo = "0";

// 1. Rota para o HTTP Transmitter ENVIAR dados (POST)
// No Build Logic, configure a URL como: https://onrender.com
app.post('/api/dados', (req, res) => {
  console.log('Recebido do Roblox:', req.body);

  // O Build Logic costuma enviar algo como { "value": "texto" } ou parâmetros configurados
  ultimoDadoDoJogo = JSON.stringify(req.body);

  // Responde de volta para a saída "Received Post" do HTTP Transmitter
  res.json({
    status: "ok",
    value: comandoParaOJogo
  });
});

// 2. Rota para o HTTP Transmitter LER dados (GET)
// O jogo consulta essa rota periodicamente se o GET estiver ativado
app.get('/api/dados', (req, res) => {
  res.send(comandoParaOJogo);
});

// 3. Rota interna para o seu HTML atualizar o comando ou ler o status
app.get('/status-web', (req, res) => {
  res.json({
    recebidoDoJogo: ultimoDadoDoJogo,
    enviandoParaJogo: comandoParaOJogo
  });
});

app.post('/comando-web', (req, res) => {
  if (req.body.comando !== undefined) {
    comandoParaOJogo = String(req.body.comando);
  }
  res.json({ sucesso: true, comandoAtual: comandoParaOJogo });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
