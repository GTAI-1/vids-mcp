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
    for (const m of ["getByText", "getByLabel", "getByPlaceholder", "getByTitle"]) {
      const orig = proto[m];
      proto[m] = function (t: string | RegExp, o?: { exact?: boolean }) {
        return orig.call(this, both(t, o?.exact), o);
      };
    }
  }
}
