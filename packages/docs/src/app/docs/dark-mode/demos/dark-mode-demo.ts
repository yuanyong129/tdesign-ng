import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { TButtonModule, TInputModule, TSpaceModule, TTagModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-dark-mode',
  imports: [TButtonModule, TInputModule, TSpaceModule, TTagModule],
  template: `
    <div
      style="
        padding: 16px;
        border-radius: 6px;
        background: var(--td-bg-color-secondarycontainer);
      "
    >
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px">
        <t-space [breakLine]="true" [size]="16" align="center">
          <t-button variant="outline" (click)="toggle()">
            {{ isDark() ? '恢复浅色' : '切换到深色' }}
          </t-button>
          <span class="demo-hint">当前根节点：{{ isDark() ? 'dark' : 'light' }}</span>
        </t-space>
        <t-space [breakLine]="true" [size]="16">
          <t-button theme="primary">主按钮</t-button>
          <t-button variant="outline">描边按钮</t-button>
          <t-tag theme="primary">标签</t-tag>
          <t-input placeholder="输入框占位文字" />
        </t-space>
      </div>
      <p class="demo-hint">
        本 demo 直接切换 <code>document.documentElement</code> 的
        <code>theme-mode="dark"</code> 与 <code>.dark</code>，所以整个文档站会一起变暗；
        不会写入文档站的 localStorage，也不改变右上角文档站开关的状态。
      </p>
    </div>
  `,
})
export class DemoDarkMode {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly root = this.document.documentElement;
  private readonly originalMode = this.root.getAttribute('theme-mode');
  private readonly originalDarkClass = this.root.classList.contains('dark');
  private readonly originalStored = this.readStoredTheme();
  private changed = false;

  protected readonly isDark = signal(this.readRootDark());

  constructor() {
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => this.isDark.set(this.readRootDark()));
    observer.observe(this.root, { attributes: true, attributeFilter: ['theme-mode', 'class'] });
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      this.restore();
    });
  }

  protected toggle(): void {
    const next = !this.isDark();
    this.root.setAttribute('theme-mode', next ? 'dark' : 'light');
    this.root.classList.toggle('dark', next);
    this.isDark.set(next);
    this.changed = true;
  }

  private readRootDark(): boolean {
    return (
      this.root.getAttribute('theme-mode') === 'dark' || this.root.classList.contains('dark')
    );
  }

  private readStoredTheme(): string | null {
    try {
      return localStorage.getItem('tdesign-docs-theme');
    } catch {
      return null;
    }
  }

  /** 离开页面时恢复演示前的根节点状态；若用户刚点过文档站自己的开关，则保留用户选择。 */
  private restore(): void {
    if (!this.changed) return;
    if (this.readStoredTheme() !== this.originalStored) return;
    if (this.originalMode === null) this.root.removeAttribute('theme-mode');
    else this.root.setAttribute('theme-mode', this.originalMode);
    this.root.classList.toggle('dark', this.originalDarkClass);
  }
}
