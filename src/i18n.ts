import type { Page } from "playwright-core";

// The driver finds Vids' controls by their English names, but Vids shows the Google account's language whatever `hl=`
// says (the home page and the editor both came up in pt-BR with hl=en, 2026-12-09). Every English name below also
// matches its pt-BR twin, so the call sites keep their English names. Add a language by adding a column here.
//
// Only names read from the live page belong here. Never guess a translation.
export const PT: Record<string, string> = {
  // Home and editor shell
  "Blank video": "Vídeo em branco",
  Insertion: "Inserção",
  Rename: "Renomear",
  Close: "Fechar",
  // Insertion toolbar buttons
  "Generate an AI video clip": "Gerar um vídeo com IA",
  "Generate an avatar": "Gerar um avatar",
  "Generate a voiceover": "Gerar uma narração",
  "Generate music": "Gerar música",
  Captions: "Legendas",
  // AI video clip sheet
  "AI video clip": "Clipe de vídeo gerado com IA",
  Create: "Criar",
  Edit: "Editar",
  Animate: "Animar",
  Extend: "Estender",
  "Hide gallery": "Ocultar galeria",
  Expand: "Abrir",
  "Add avatar or ingredients": "Adicionar avatar ou elementos",
  "Generation settings": "Configurações de geração",
  Generate: "Gerar",
  "Aspect ratio": "Proporção",
  Landscape: "Paisagem",
  Portrait: "Retrato",
  "Video duration": "Duração do vídeo",
  "Add video": "Adicionar vídeo",
  "Add image": "Adicionar imagem",
  Upload: "Fazer upload",
  // AI avatar and AI voiceover sheets, Avatars and voice dialogs
  "AI avatar": "Avatar de IA",
  "AI voiceover": "Narração com IA",
  Scripts: "Roteiros",
  "Previous script": "Script anterior",
  Preview: "Prévia",
  "Change the avatar": "Mudar o avatar",
  "Change the voice": "Mudar a voz",
  "Insert voiceover": "Inserir narração",
  Avatars: "Avatares",
  "Select a voice": "Selecionar uma voz",
  "Close dialog": "Fechar caixa de diálogo",
  // Music and captions sheets
  "Generate a song": "Gere uma música",
  Duration: "Duração",
  "30 second clip": "Clipe de 30 segundos",
  "Full song": "Música inteira",
  "Apply to": "Aplicar a",
  "All scenes": "Todas as cenas",
  "Current scene": "Cena atual",
  // Editor shell
  "Show timing": "Mostrar marcação de tempo",
  "Zoom to fit timeline": "Ajuste a visualização da linha do tempo com o recurso de zoom",
  "New scene (Ctrl+M)": "Nova cena (Ctrl+M)",
  // Menu bar
  File: "Arquivo",
  Download: "Baixar",
  "MP4 video": "Vídeo MP4",
  "GIF animation": "Animação GIF",
  Scene: "Cena",
  "Delete scene": "Excluir cena",
  Delete: "Excluir",
  Arrange: "Organizar",
  Order: "Ordenar",
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Longest first, so "Generate an avatar" is replaced as a whole and not as "Generate" plus the rest.
const KEY_RE = new RegExp(Object.keys(PT).sort((a, b) => b.length - a.length).map(esc).join("|"), "g");

// "Generate" -> /(?:Generate|Gerar)/i. A string that is not a known name is returned as it came.
function both(v: string | RegExp, exact?: boolean): string | RegExp {
  if (typeof v === "string") {
    const pt = PT[v];
    if (!pt) return v;
    const alt = `(?:${esc(v)}|${esc(pt)})`;
    return new RegExp(exact ? `^${alt}$` : alt, "i");
  }
  const source = v.source.replace(KEY_RE, (k) => `(?:${k}|${esc(PT[k])})`);
  return source === v.source ? v : new RegExp(source, v.flags);
}

const DONE = Symbol.for("vids-mcp.i18n");

// Playwright builds every locator through the Frame and Locator classes (Page delegates to its Frame), so wrapping
// those two once covers all the call sites. Safe to call again for every page.
export function matchBothLanguages(page: Page): void {
  for (const proto of [Object.getPrototypeOf(page.mainFrame()), Object.getPrototypeOf(page.locator("body"))]) {
    if (proto[DONE]) continue;
    proto[DONE] = true;
    const byRole = proto.getByRole;
    proto.getByRole = function (role: string, o?: { name?: string | RegExp; exact?: boolean }) {
      return byRole.call(this, role, o?.name === undefined ? o : { ...o, name: both(o.name, o.exact) });
    };
    // Locator.filter({ hasText, hasNotText }) matches on the page's own words too.
    if (proto.filter && proto.getByRole && proto.nth) {
      const filter = proto.filter;
      proto.filter = function (o?: { hasText?: string | RegExp; hasNotText?: string | RegExp }) {
        if (!o || (o.hasText === undefined && o.hasNotText === undefined)) return filter.call(this, o);
        const t = { ...o };
        if (t.hasText !== undefined) t.hasText = both(t.hasText);
        if (t.hasNotText !== undefined) t.hasNotText = both(t.hasNotText);
        return filter.call(this, t);
      };
    }
    for (const m of ["getByText", "getByLabel", "getByPlaceholder", "getByTitle"]) {
      const orig = proto[m];
      proto[m] = function (t: string | RegExp, o?: { exact?: boolean }) {
        return orig.call(this, both(t, o?.exact), o);
      };
    }
  }
}
