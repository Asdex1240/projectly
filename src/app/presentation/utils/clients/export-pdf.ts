const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1123;
const PAGE_MARGIN = 60;
const SCALE = 2;
const A4_MM = { width: 210, height: 297 };

// Bloques que no deben quedar partidos entre dos páginas.
const UNBREAKABLE = "tr, li, p, h1, h2, .phase, .price-item, .doc-total, .price-total, .totals, img";
// Espacio que un título debe tener debajo para no quedar solo al final de la página.
const HEADING_KEEP = 60;

interface Block {
  top: number;
  bottom: number;
}

function measureBlocks(node: HTMLElement): Block[] {
  const origin = node.getBoundingClientRect().top;
  return Array.from(node.querySelectorAll<HTMLElement>(UNBREAKABLE), (element) => {
    const rect = element.getBoundingClientRect();
    const keep = element.tagName === "H2" ? HEADING_KEEP : 0;
    return { top: rect.top - origin, bottom: rect.bottom - origin + keep };
  });
}

function contentBottom(node: HTMLElement): number {
  const origin = node.getBoundingClientRect().top;
  const bottoms = Array.from(node.children)
    .filter((child) => child.tagName !== "STYLE")
    .map((child) => child.getBoundingClientRect().bottom - origin);
  return Math.ceil(Math.max(0, ...bottoms));
}

function paginate(blocks: Block[], total: number) {
  const pages: { start: number; end: number; offset: number }[] = [];
  let start = 0;

  while (start < total) {
    // La primera página ya trae el margen superior en el padding del documento.
    const offset = pages.length === 0 ? 0 : PAGE_MARGIN;
    const limit = start + PAGE_HEIGHT - offset - PAGE_MARGIN;
    let end = Math.min(limit, total);

    if (end < total) {
      let cut = end;
      let moved = true;
      while (moved) {
        moved = false;
        for (const block of blocks) {
          if (block.top < cut && block.bottom > cut && block.top > start) {
            cut = block.top;
            moved = true;
          }
        }
      }
      // Un bloque más alto que la página se corta de todos modos.
      if (cut - start > PAGE_HEIGHT / 3) end = Math.floor(cut);
    }

    pages.push({ start, end, offset });
    start = end;
  }

  return pages;
}

/**
 * Genera y descarga el PDF de un documento (Cotización o Alcance) sin abrir ventanas.
 * Cada página es una imagen, así que el texto del PDF no es seleccionable.
 * Se usa html2canvas-pro porque soporta los colores `oklch` de Tailwind v4.
 */
export async function downloadDocumentPdf(node: HTMLElement, title: string): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas-pro"),
    import("jspdf"),
  ]);

  const pages = paginate(measureBlocks(node), contentBottom(node));
  const canvas = await html2canvas(node, { scale: SCALE, backgroundColor: "#ffffff", useCORS: true });

  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  pdf.setProperties({ title });

  pages.forEach(({ start, end, offset }, index) => {
    const page = document.createElement("canvas");
    page.width = PAGE_WIDTH * SCALE;
    page.height = PAGE_HEIGHT * SCALE;
    const context = page.getContext("2d");
    if (!context) throw new Error("canvas no disponible");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, page.width, page.height);
    const height = (end - start) * SCALE;
    context.drawImage(canvas, 0, start * SCALE, page.width, height, 0, offset * SCALE, page.width, height);

    if (index > 0) pdf.addPage();
    pdf.addImage(page.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, A4_MM.width, A4_MM.height);
  });

  await pdf.save(`${title.replace(/[\\/:*?"<>|]+/g, "-")}.pdf`, { returnPromise: true });
}
