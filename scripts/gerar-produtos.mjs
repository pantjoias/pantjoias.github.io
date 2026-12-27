// Junta todas as peças de conteudo/produtos/*.json em js/produtos.js.
// O GitHub roda este script automaticamente a cada mudança feita no painel.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const pasta = "conteudo/produtos";
const pecas = [];
for (const arquivo of readdirSync(pasta).filter((f) => f.endsWith(".json")).sort()) {
  try {
    const p = JSON.parse(readFileSync(join(pasta, arquivo), "utf8"));
    const imagens = (p.imagens || []).map((i) => (typeof i === "string" ? i : i && i.foto)).filter(Boolean);
    pecas.push({
      id: arquivo.replace(/\.json$/, ""),
      nome: p.nome || "",
      categoria: p.categoria || "",
      material: p.material || "",
      publico: p.publico || "feminino",
      preco: Number(p.preco) || 0,
      estoque: p.estoque === undefined || p.estoque === null || p.estoque === "" ? null : Number(p.estoque),
      precoAntigo: Number(p.precoAntigo) || 0,
      descricao: p.descricao || "",
      detalhes: (p.detalhes || []).map((d) => (typeof d === "string" ? d : d && d.detalhe)).filter(Boolean),
      modelos: (p.modelos || []).map((m) => (typeof m === "string" ? { nome: m, disponivel: true } : { nome: (m && m.nome) || "", disponivel: !(m && m.disponivel === false), estoque: m && m.estoque !== undefined && m.estoque !== null && m.estoque !== "" ? Number(m.estoque) : null })).filter((m) => m.nome),
      tamanhos: (p.tamanhos || []).map((t) => (typeof t === "string" ? t : t && t.tamanho)).filter(Boolean),
      selo: p.selo || "",
      destaque: !!p.destaque,
      ativo: p.ativo !== false,
      provaDagua: p.provaDagua !== false,
      imagens,
      ordem: Date.parse(p.data || "") || 0,
    });
  } catch (e) {
    console.error(`Ignorando ${arquivo}: ${e.message}`);
  }
}
const js = `/* Gerado automaticamente a partir do painel (/admin). Não edite à mão. */\nwindow.PRODUTOS = ${JSON.stringify(pecas, null, 1).replace(/</g, "\\u003c")};\n`;
writeFileSync("js/produtos.js", js);
console.log(`${pecas.length} peças geradas em js/produtos.js`);
