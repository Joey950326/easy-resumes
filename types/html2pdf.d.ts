declare module "html2pdf.js" {
  type Html2PdfWorker = {
    set: (opt: Record<string, unknown>) => Html2PdfWorker;
    from: (element: HTMLElement) => Html2PdfWorker;
    toCanvas: () => Html2PdfWorker;
    get: (key: string) => Promise<HTMLCanvasElement>;
    save: () => Promise<void>;
    prop: { canvas?: HTMLCanvasElement };
  };

  export default function html2pdf(): Html2PdfWorker;
}