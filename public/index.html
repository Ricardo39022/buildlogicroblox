import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("build-logic-state");

  // 1. Requisição POST
  if (req.method === "POST") {
    const textoBruto = await req.text();
    let body = {};
    try {
      body = textoBruto ? JSON.parse(textoBruto) : {};
    } catch {
      body = { raw: textoBruto };
    }

    // A) Se vier do painel web (salvando nova imagem ou resetando)
    if (body.origem === "web") {
      if (body.acao === "reset") {
        await store.set("indicePixel", "0");
        return Response.json({ sucesso: true, indice: 0 });
      }

      const listaPixels = Array.isArray(body.pixels) ? body.pixels : [];
      await store.set("pixelsImagem", JSON.stringify(listaPixels));
      await store.set("indicePixel", "0");
      await store.set("metaImagem", JSON.stringify({
        largura: body.largura || 0,
        altura: body.altura || 0,
        total: listaPixels.length
      }));
      return Response.json({ sucesso: true, total: listaPixels.length });
    }

    // B) Se vier do HTTP Transmitter no Build Logic:
    // Lê o pixel atual, devolve para o jogo e avança para o próximo pixel
    const pixelsRaw = await store.get("pixelsImagem");
    const pixels = pixelsRaw ? JSON.parse(pixelsRaw) : [];
    const indiceAtual = parseInt((await store.get("indicePixel")) || "0", 10);

    if (pixels.length === 0) {
      return Response.json({ value: "0000000", fim: true });
    }

    // Se já acabou a imagem, devolve 0000000 com flag fim: true
    if (indiceAtual >= pixels.length) {
      return Response.json({
        value: "0000000",
        indice: indiceAtual,
        total: pixels.length,
        fim: true
      });
    }

    const pixelAtual = pixels[indiceAtual];
    const proximoIndice = indiceAtual + 1;
    await store.set("indicePixel", String(proximoIndice));

    return Response.json({
      value: pixelAtual,
      indice: indiceAtual,
      total: pixels.length,
      fim: proximoIndice >= pixels.length
    });
  }

  // 2. Requisição GET (Status para o painel HTML ou consulta sem avançar pixel)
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

    // Se usar GET no jogo em vez de POST, também entrega o pixel atual e avança
    if (pixels.length === 0 || indiceAtual >= pixels.length) {
      return Response.json({ value: "0000000", fim: true });
    }

    const pixelAtual = pixels[indiceAtual];
    await store.set("indicePixel", String(indiceAtual + 1));

    return Response.json({
      value: pixelAtual,
      indice: indiceAtual,
      total: pixels.length,
      fim: (indiceAtual + 1) >= pixels.length
    });
  }

  return Response.json({ error: "Método não permitido" }, { status: 405 });
};
