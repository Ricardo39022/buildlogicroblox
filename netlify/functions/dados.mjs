import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("build-logic-state");

  // 1. Requisição POST (vindo do Roblox OU do painel HTML)
  if (req.method === "POST") {
    const textoBruto = await req.text();
    let body = {};
    try {
      body = textoBruto ? JSON.parse(textoBruto) : {};
    } catch {
      body = { raw: textoBruto };
    }

    // Se vier do painel HTML, atualiza o valor para o jogo
    if (body.origem === "web") {
      const novoComando = String(body.comando ?? "0");
      await store.set("comandoParaOJogo", novoComando);
      return Response.json({ sucesso: true, comandoAtual: novoComando });
    }

    // Veio do HTTP Transmitter do Build Logic
    await store.set("ultimoDadoDoJogo", JSON.stringify(body));
    const comandoAtual = (await store.get("comandoParaOJogo")) || "0";

    // Devolve JSON válido para o jogo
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

    // Devolve JSON válido para o GET do HTTP Transmitter no Roblox
    return Response.json({
      value: comandoAtual
    });
  }

  return Response.json({ error: "Método não permitido" }, { status: 405 });
};
