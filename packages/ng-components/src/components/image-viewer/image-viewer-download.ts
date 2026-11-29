/** Default download action. Each viewer owns its requests, timers and temporary URLs. */
export class ImageViewerDownload {
  private pending: AbortController | null = null;
  private timeout: ReturnType<typeof setTimeout> | null = null;
  private readonly urls = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(private readonly document: Document) {}

  cancel(): void {
    this.pending?.abort(); this.pending = null;
    if (this.timeout !== null) clearTimeout(this.timeout);
    this.timeout = null;
    for (const [url, timer] of this.urls) { clearTimeout(timer); URL.revokeObjectURL(url); }
    this.urls.clear();
  }

  async run(source: string | File, policy: ReferrerPolicy | undefined, current: () => boolean): Promise<void> {
    this.cancel();
    try {
      if (!current()) return;
      if (typeof File !== 'undefined' && source instanceof File) {
        this.blob(source, source.name || 'image.png', policy); return;
      }
      if (typeof source !== 'string' || !source) return;
      const url = new URL(source, this.document.baseURI);
      if (!['http:', 'https:', 'data:', 'blob:'].includes(url.protocol)) return;
      const name = this.fileName(url);
      if (url.origin === new URL(this.document.baseURI).origin || url.protocol === 'data:' || url.protocol === 'blob:') {
        this.link(url.href, name, policy); return;
      }
      const controller = new AbortController(); this.pending = controller;
      this.timeout = setTimeout(() => controller.abort(), 30000);
      try {
        const response = await this.document.defaultView!.fetch(url.href, {
          signal: controller.signal, mode: 'cors', credentials: 'omit', referrerPolicy: policy,
        });
        if (!response.ok) return;
        const blob = await response.blob();
        if (!controller.signal.aborted && this.pending === controller && current()) this.blob(blob, name, policy);
      } finally {
        if (this.pending === controller) {
          this.pending = null;
          if (this.timeout !== null) clearTimeout(this.timeout);
          this.timeout = null;
        }
      }
    } catch { /* Invalid URLs, CORS/network failures and cancellation never navigate or reject into the UI. */ }
  }

  private blob(blob: Blob, name: string, policy: ReferrerPolicy | undefined): void {
    const url = URL.createObjectURL(blob);
    this.urls.set(url, setTimeout(() => { URL.revokeObjectURL(url); this.urls.delete(url); }, 1000));
    this.link(url, name, policy);
  }

  private link(url: string, name: string, policy: ReferrerPolicy | undefined): void {
    const anchor = this.document.createElement('a');
    anchor.href = url; anchor.download = name; anchor.rel = 'noopener';
    if (policy) anchor.referrerPolicy = policy;
    this.document.body.appendChild(anchor);
    try { anchor.click(); } finally { anchor.remove(); }
  }

  private fileName(url: URL): string {
    if (url.protocol === 'data:' || url.protocol === 'blob:') return url.href.startsWith('data:image/svg+xml') ? 'image.svg' : 'image.png';
    let name = url.pathname.slice(url.pathname.lastIndexOf('/') + 1);
    try { name = decodeURIComponent(name); } catch { /* Retain undecodable names. */ }
    return name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_') || 'image.png';
  }
}
