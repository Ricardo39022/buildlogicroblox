import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("build-logic-state");

  if (req.method === "POST") {
    const textoBruto = await req.text();
    let body = {};
    try {
      body = textoBruto ? JSON.parse(textoBruto) : {};
    } catch {
      body = { raw: textoBruto };
    }

    // Salva a imagem já convertida enviada pelo navegador
    if (body.origem === "web") {
      const dadosImagem = String(body.comando ?? "");
      await store.set("comandoParaOJogo", dadosImagem);
      await store.set("metaImagem", JSON.stringify({
        largura: body.largura || 0,
        altura: body.altura || 0,
        modo: body.modo || "base64"
      }));
      return Response.json({ sucesso: true });
    }

    // Caso o próprio Build Logic mande um POST
    await store.set("ultimoDadoDoJogo", JSON.stringify(body));
    const comandoAtual = (await store.get("comandoParaOJogo")) || "";
    return Response.json({ status: "ok", value: comandoAtual });
  }

  if (req.method === "GET") {
    const url = new URL(req.url);
    const comandoAtual = (await store.get("comandoParaOJogo")) || "";
    const metaRaw = await store.get("metaImagem");
    const meta = metaRaw ? JSON.parse(metaRaw) : { largura: 0, altura: 0, modo: "base64" };

    // Status para o painel HTML
    if (url.searchParams.get("painel") === "1") {
      return Response.json({
        enviandoParaJogo: comandoAtual,
        largura: meta.largura,
        altura: meta.altura
      });
    }

    // Se o jogo pedir uma linha específica: /api/dados?linha=0
    const linhaParam = url.searchParams.get("linha");
    if (linhaParam !== null) {
      const linhas = comandoAtual.split("\n");
      const idx = parseInt(linhaParam, 10) || 0;
      return Response.json({
        linha: idx,
        totalLinhas: linhas.length,
        value: linhas[idx] ?? ""
      });
    }

    // Retorna a imagem inteira convertida em JSON válido para o Build Logic
    return Response.json({
      w: meta.largura,
      h: meta.altura,
      value: comandoAtual
    });
  }

  return Response.json({ error: "Método não permitido" }, { status: 405 });
};
