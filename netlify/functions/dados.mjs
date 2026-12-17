import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("build-logic-state");

  // 1. Requisição POST (pode vir do Roblox OU do seu painel HTML)
  if (req.method === "POST") {
    const textoBruto = await req.text();
    let body = {};
    try {
      body = JSON.parse(textoBruto);
    } catch {
      body = { raw: textoBruto };
    }

    // Se vier do painel HTML (campo "origem": "web"), atualiza o comando para o jogo
    if (body.origem === "web") {
      const novoComando = String(body.comando ?? "0");
      await store.set("comandoParaOJogo", novoComando);
      return Response.json({ sucesso: true, comandoAtual: novoComando });
    }

    // Caso contrário, veio do HTTP Transmitter do Build Logic
    await store.set("ultimoDadoDoJogo", JSON.stringify(body));
    const comandoAtual = (await store.get("comandoParaOJogo")) || "0";

    // Retorna resposta para a saída "Received Post" do HTTP Transmitter
    return Response.json({
      status: "ok",
      value: comandoAtual
    });
  }

  // 2. Requisição GET (Roblox lendo valor ou HTML buscando status)
  if (req.method === "GET") {
    const url = new URL(req.url);
    const comandoAtual = (await store.get("comandoParaOJogo")) || "0";

    // Se o HTML pedir o painel completo (?painel=1)
    if (url.searchParams.get("painel") === "1") {
      const ultimoDadoDoJogo = (await store.get("ultimoDadoDoJogo")) || "Nenhum dado recebido ainda";
      return Response.json({
        recebidoDoJogo: ultimoDadoDoJogo,
        enviandoParaJogo: comandoAtual
      });
    }

    // Resposta limpa em texto para o GET do HTTP Transmitter no Roblox
    return new Response(comandoAtual, {
      headers: { "Content-Type": "text/plain" }
    });
  }

  return new Response("Método não permitido", { status: 405 });
};
