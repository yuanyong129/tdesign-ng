import { Component, computed, signal } from '@angular/core';
import {
  TTableModule,
  type TableColumn,
  type TableRow,
  type TableRowEditEvent,
  type TableRowValidateEvent,
  type TableValidateEvent,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-editable',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data()"
      [columns]="columns"
      rowKey="id"
      (rowEdit)="handleRowEdit($event)"
      (rowValidate)="handleRowValidate($event)"
      (validate)="handleValidate($event)"
    />
    <p class="demo-hint">
      点击带铅笔图标的单元格进入编辑：Enter 或失焦保存并校验，Esc 退出编辑（不校验）；姓名、邮箱必填，邮箱需符合邮箱格式，积分需在 0 ~ 100 之间。
      「工号」列设置了 validateTrigger: 'blur'：输入时不校验，焦点离开输入框（失焦）时才校验并发出 (rowValidate) / (validate)；
      校验失败时编辑器变为错误态并留在编辑态。
      校验失败时编辑器变为错误态并在下方显示提示，单元格停留在编辑态。(rowEdit) 已触发 {{ rowEditCount() }} 次；
      最近一次 (rowValidate)：{{ lastValidate() }}；当前 (validate).result 有 {{ validateErrors() }} 个错误单元格。
      当前数据：{{ summary() }}。
    </p>
  `,
})
export class DemoTableEditable {
  protected readonly rowEditCount = signal(0);

  protected readonly lastValidate = signal('（暂无）');

  protected readonly validateErrors = signal(0);

  protected readonly data = signal<TableRow[]>([
    { id: 1, name: '李四', role: '后端工程师', score: 88, code: 'AB123', email: 'lisi@example.com' },
    { id: 2, name: '张三', role: '前端工程师', score: 92, code: 'AB124', email: 'zhangsan@example.com' },
    { id: 3, name: '赵六', role: '设计师', score: 79, code: 'CD201', email: 'zhaoliu@example.com' },
  ]);

  protected readonly summary = computed(() =>
    this.data()
      .map((row) => `${row['name']}（${row['role']}，积分 ${row['score']}）`)
      .join('；'),
  );

  protected readonly columns: TableColumn[] = [
    {
      colKey: 'name',
      title: '姓名',
      width: 160,
      edit: {
        component: 'input',
        rules: [{ required: true, message: '姓名不能为空' }],
      },
    },
    {
      colKey: 'role',
      title: '角色',
      width: 180,
      edit: {
        component: 'select',
        props: {
          options: [
            { label: '前端工程师', value: '前端工程师' },
            { label: '后端工程师', value: '后端工程师' },
            { label: '设计师', value: '设计师' },
          ],
        },
      },
    },
    {
      colKey: 'score',
      title: '积分',
      width: 140,
      edit: {
        component: 'number',
        props: { min: 0, max: 100, step: 1 },
        rules: [{ type: 'number', min: 0, max: 100, message: '积分需在 0 ~ 100 之间' }],
      },
    },
    {
      colKey: 'code',
      title: '工号',
      width: 160,
      edit: {
        component: 'input',
        // 官方 1.21.0 新增：失焦时才校验（输入过程不校验）
        validateTrigger: 'blur',
        rules: [
          { required: true, message: '工号不能为空' },
          { pattern: /^[A-Z]{2}\d{3}$/, message: '工号格式应为 2 个大写字母 + 3 位数字，如 AB123' },
        ],
      },
    },
    {
      colKey: 'email',
      title: '邮箱',
      edit: {
        component: 'input',
        rules: [
          { required: true, message: '邮箱不能为空' },
          { type: 'email', message: '邮箱格式不正确' },
        ],
      },
    },
  ];

  protected handleRowEdit(event: TableRowEditEvent): void {
    this.rowEditCount.update((count) => count + 1);
    this.data.update((rows) =>
      rows.map((row) => (row['id'] === event.editedRow['id'] ? event.editedRow : row)),
    );
  }

  protected handleRowValidate(event: TableRowValidateEvent): void {
    const first = event.result[0];
    if (!first) {
      this.lastValidate.set('（无结果）');
      return;
    }
    this.lastValidate.set(
      first.errorList.length
        ? `「${first.col.title ?? first.col.colKey}」校验失败：${first.errorList[0].message ?? ''}`
        : `「${first.col.title ?? first.col.colKey}」校验通过`,
    );
  }

  protected handleValidate(event: TableValidateEvent): void {
    this.validateErrors.set(Object.keys(event.result).length);
  }
}
