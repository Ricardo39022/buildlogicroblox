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

    // A) Ações vindas do painel web
    if (body.origem === "web") {
      if (body.acao === "reset") {
        await store.set("indicePixel", "0");
        await store.set("ultimoPing", "0");
        return Response.json({ sucesso: true, indice: 0 });
      }

      const listaPixels = Array.isArray(body.pixels) ? body.pixels : [];
      await store.set("pixelsImagem", JSON.stringify(listaPixels));
      await store.set("indicePixel", "0");
      await store.set("ultimoPing", "0");
      await store.set("metaImagem", JSON.stringify({
        largura: body.largura || 0,
        altura: body.altura || 0,
        total: listaPixels.length
      }));
      return Response.json({ sucesso: true, total: listaPixels.length });
    }

    // B) Requisição vinda do Build Logic
    const pixelsRaw = await store.get("pixelsImagem");
    const pixels = pixelsRaw ? JSON.parse(pixelsRaw) : [];
    const indiceAtual = parseInt((await store.get("indicePixel")) || "0", 10);

    if (pixels.length === 0 || indiceAtual >= pixels.length) {
      return Response.json({ value: "0000000", indice: indiceAtual, total: pixels.length, fim: true });
    }

    // Trava anti-duplicação: ignora se o jogo mandou valor "0" (borda de descida)
    // ou se duas requisições chegaram em menos de 150ms
    const valorRecebido = String(body.value ?? "");
    const agora = Date.now();
    const ultimoPing = parseInt((await store.get("ultimoPing")) || "0", 10);

    if (valorRecebido === "0" || (agora - ultimoPing) < 150) {
      // Repete o pixel atual sem avançar o contador
      const idxSeguro = Math.max(0, indiceAtual - 1);
      return Response.json({
        value: pixels[idxSeguro],
        indice: idxSeguro,
        total: pixels.length,
        repetido: true
      });
    }

    // Avança 1 único pixel
    const pixelAtual = pixels[indiceAtual];
    const proximoIndice = indiceAtual + 1;
    await store.set("indicePixel", String(proximoIndice));
    await store.set("ultimoPing", String(agora));

    return Response.json({
      value: pixelAtual,
      indice: indiceAtual,
      total: pixels.length,
      fim: proximoIndice >= pixels.length
    });
  }

  // GET apenas consulta o estado atual SEM avançar o pixel
  if (req.method === "GET") {
    const url = new URL(req.url);
    const pixelsRaw = await store.get("pixelsImagem");
    const pixels = pixelsRaw ? JSON.parse(pixelsRaw) : [];
    const indiceAtual = parseInt((await store.get("indicePixel")) || "0", 10);
    const metaRaw = await store.get("metaImagem");
    const meta = metaRaw ? JSON.parse(metaRaw) : { largura: 0, altura: 0 };

    if (url.searchParams.get("painel") === "1") {
      return Response.json({
        largura: meta.largura,
        altura: meta.altura,
        indice: indiceAtual,
        total: pixels.length
      });
    }

    const idxLeitura = Math.max(0, indiceAtual - 1);
    return Response.json({
      value: pixels[idxLeitura] || "0000000",
      indice: idxLeitura,
      total: pixels.length
    });
  }

  return Response.json({ error: "Método não permitido" }, { status: 405 });
};
