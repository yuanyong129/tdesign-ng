import { Component, signal, viewChild } from '@angular/core';
import { TButton, TDialog, TDrawer, TImageViewer, TInput, type ImageScale, type ImageViewerScale, type ImageViewerAttachNode, type ImageViewerContent, type ImageViewerImage, type ImageViewerMode } from '@tdesign-ng/components';

const IMAGES = ['#0052d6', '#00a870', '#ed7b2f'].map((color, index) => ({
  mainImage: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect width="480" height="320" fill="${color}"/><text x="240" y="180" text-anchor="middle" font-size="64" fill="white">${index + 1}</text></svg>`),
  download: false,
}));

@Component({
  selector: 'demo-image-viewer-lifecycle',
  imports: [TButton, TImageViewer, TInput, TDialog, TDrawer],
  template: `
    <div class="viewer-controls">
      <t-button class="viewer-open" variant="outline" (click)="visible.set(true)">打开预览</t-button>
      <t-button variant="outline" (click)="acceptVisible.set(!acceptVisible())">接受显隐：{{ acceptVisible() }}</t-button>
      <t-button variant="outline" (click)="acceptIndex.set(!acceptIndex())">接受切图：{{ acceptIndex() }}</t-button>
      <t-button variant="outline" (click)="mode.set(mode() === 'modal' ? 'modeless' : 'modal')">{{ mode() }}</t-button>
      <t-button variant="outline" (click)="target.set('#viewer-target-a')">挂载 A</t-button>
      <t-button variant="outline" (click)="target.set('#viewer-target-b')">挂载 B</t-button>
      <t-button variant="outline" (click)="target.set('body')">挂载 body</t-button>
      <t-button variant="outline" (click)="scale.set({ min: .25, max: 4, step: .25, defaultScale: 1 })">扩大缩放范围</t-button>
      <t-button variant="outline" (click)="panelSize.set({ minWidth: 640, minHeight: 400 })">面板最小 640×400</t-button>
      <t-input class="viewer-outside-input" placeholder="外部输入，不被 modeless 方向键接管" />
    </div>
    <div id="viewer-target-a"><t-input placeholder="目标 A 原有业务输入" /></div>
    <div id="viewer-target-b"><span>目标 B：迁移预览不会替换这里的内容。</span></div>
    <ng-template #trigger let-open="open"><t-button class="viewer-template-trigger" variant="text" (click)="open(1)">从第 2 张打开</t-button></ng-template>
    <ng-template #title><span>图片 {{ index() ?? 0 }} <t-input class="viewer-editor" placeholder="输入区保留方向键" />
      <t-button variant="text" (click)="target.set('#viewer-target-a')">迁移 A</t-button>
      <t-button variant="text" (click)="target.set('#viewer-target-b')">迁移 B</t-button>
      <t-button class="viewer-open-dialog" variant="outline" (click)="dialog.show()">上层 Dialog</t-button>
      <t-button variant="outline" (click)="drawer.show()">上层 Drawer</t-button>
      <t-button variant="text" (click)="acceptVisible.set(!acceptVisible())">接受关闭 {{ acceptVisible() }}</t-button>
    </span></ng-template>
    @if (mounted()) {
      <t-image-viewer #viewer [attach]="target()" [images]="images()" [visible]="visible()" [index]="index()" [defaultVisible]="defaultVisible()" [defaultIndex]="defaultIndex()"
        [mode]="mode()" [trigger]="trigger" [title]="customTitle() ? title : undefined" [closeBtn]="closeButton()"
        [showOverlay]="overlay()" [closeOnOverlay]="overlayClose()" [closeOnEscKeydown]="escape()" [zIndex]="zIndex()"
        [imageScale]="scale()" [viewerScale]="panelSize()" [draggable]="draggable()"
        (visibleChange)="onVisible($event)" (indexChange)="onIndex($event.index)" (close)="closes.update(increment)" />
    }
    <t-dialog #dialog header="上层 Dialog" body="Escape 每次仅关闭一层。" [zIndex]="4000" />
    <t-drawer #drawer header="上层 Drawer" body="与预览器共用层级和滚动锁。" [zIndex]="4500" />
    <p class="demo-hint">显隐提案 {{ proposals() }}；切图提案 {{ changes() }}；关闭通知 {{ closes() }}。</p>
  `,
  styles: [`.viewer-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; } .viewer-editor { display: inline-block; width: 180px; }`],
})
export class DemoImageViewerLifecycle {
  readonly viewer = viewChild<TImageViewer>('viewer');
  readonly dialog = viewChild.required<TDialog>('dialog');
  readonly drawer = viewChild.required<TDrawer>('drawer');
  readonly images = signal<ImageViewerImage[]>(IMAGES);
  readonly visible = signal<boolean | undefined>(false);
  readonly index = signal<number | undefined>(0);
  readonly defaultVisible = signal(false);
  readonly defaultIndex = signal(0);
  readonly acceptVisible = signal(true);
  readonly acceptIndex = signal(true);
  readonly mounted = signal(true);
  readonly mode = signal<ImageViewerMode>('modal');
  readonly target = signal<ImageViewerAttachNode>(undefined);
  readonly customTitle = signal(true);
  readonly closeButton = signal<boolean | ImageViewerContent>(true);
  readonly overlay = signal<boolean | undefined>(undefined);
  readonly overlayClose = signal(false);
  readonly escape = signal(true);
  readonly zIndex = signal(3000);
  readonly scale = signal<Partial<ImageScale> | undefined>(undefined);
  readonly panelSize = signal<ImageViewerScale | undefined>(undefined);
  readonly draggable = signal(true);
  readonly proposals = signal(0);
  readonly changes = signal(0);
  readonly closes = signal(0);
  readonly increment = (value: number) => value + 1;
  onVisible(value: boolean): void { this.proposals.update(this.increment); if (this.acceptVisible()) this.visible.set(value); }
  onIndex(value: number): void { this.changes.update(this.increment); if (this.acceptIndex()) this.index.set(value); }
}
