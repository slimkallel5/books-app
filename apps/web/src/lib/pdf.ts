import type { PDFDocumentProxy } from 'pdfjs-dist';

type PdfjsModule = typeof import('pdfjs-dist');

let pdfjsPromise: Promise<PdfjsModule> | null = null;

async function getPdfjs(): Promise<PdfjsModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist');
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

export async function loadPdf(url: string): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs();
  // A3 scans can be large; keep the PDF engine off the main-thread critical path.
  return pdfjs.getDocument({ url, isEvalSupported: false }).promise;
}

/**
 * Render one PDF page to an object URL sized for an A3 leaf. The bitmap is
 * capped so a 600-page scan cannot exhaust memory.
 */
export async function renderPdfPage(
  doc: PDFDocumentProxy,
  pageNumber: number,
  maxWidth = 1000,
): Promise<string> {
  const page = await doc.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const targetWidth = Math.min(maxWidth * ratio, base.width * 2);
  const viewport = page.getViewport({ scale: targetWidth / base.width });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context unavailable');

  await page.render({ canvasContext: context, viewport }).promise;

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.86),
  );
  if (!blob) throw new Error('Could not encode PDF page');
  return URL.createObjectURL(blob);
}
