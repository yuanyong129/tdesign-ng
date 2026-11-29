import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const resolveAngular = (name) =>
  pathToFileURL(
    require.resolve(name, {
      paths: ['packages/docs', 'node_modules/@angular/compiler-cli'],
    }),
  ).href;
await import(resolveAngular('@angular/compiler'));
const { createEnvironmentInjector } = await import(
  resolveAngular('@angular/core')
);
for (const [source, target] of [
  [
    'packages/ng-components/src/locale/zh_CN.ts',
    '.local-cache/config-unit/locale/zh_CN.mjs',
  ],
  [
    'packages/ng-components/src/components/config-provider/config-provider.service.ts',
    '.local-cache/config-unit/components/config-provider/config-provider.service.mjs',
  ],
]) {
  fs.mkdirSync(target.slice(0, target.lastIndexOf('/')), { recursive: true });
  let code = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ES2022,
      experimentalDecorators: true,
    },
  }).outputText;
  code = code.replace(
    /['"]@angular\/core['"]/g,
    JSON.stringify(resolveAngular('@angular/core')),
  );
  code = code.replace(/(\.\.\/\.\.\/locale\/zh_CN)(['"])/, '$1.mjs$2');
  fs.writeFileSync(target, code);
}
const { TConfigService, mergeGlobalConfig, formatConfigText } = await import(
  '../.local-cache/config-unit/components/config-provider/config-provider.service.mjs'
);
const root = createEnvironmentInjector([TConfigService]);
const parent = createEnvironmentInjector([TConfigService], root);
const child = createEnvironmentInjector([TConfigService], parent);
const sibling = createEnvironmentInjector([TConfigService], root);
const p = parent.get(TConfigService),
  c = child.get(TConfigService),
  s = sibling.get(TConfigService);
p.setConfig({
  pagination: { total: 'Total {count}' },
  dialog: { confirm: 'OK' },
});
c.setConfig({ dialog: { cancel: 'Back' } });
assert.equal(c.config().dialog.confirm, 'OK');
assert.equal(c.config().dialog.cancel, 'Back');
assert.equal(s.config().dialog.confirm, '确认');
p.setConfig({ dialog: { confirm: 'Save' } });
assert.equal(c.config().dialog.confirm, 'Save');
child.destroy();
assert.equal(p.config().dialog.confirm, 'Save');
p.setConfig({
  attach: { popup: '#overlay' },
  animation: { exclude: ['fade'] },
});
assert.equal(p.attach('popup'), '#overlay');
assert.equal(p.attach('dialog'), undefined);
assert(!p.animationEnabled('fade'));
assert(p.animationEnabled('ripple'));
p.setConfig({ animation: { include: ['fade'] } });
assert(p.animationEnabled('fade'));
assert(!p.animationEnabled('expand'));
assert.equal(
  formatConfigText('No items | One item | {count} items', { count: 0 }),
  'No items',
);
assert.equal(
  formatConfigText('No items | One item | {count} items', { count: 2 }),
  '2 items',
);
assert.equal(
  mergeGlobalConfig(
    { pagination: { page: '页', jumpTo: '跳转' } },
    { pagination: { page: '' } },
  ).pagination.page,
  '',
);
root.destroy();
parent.destroy();
sibling.destroy();
console.log(
  'PASS: parent inheritance, sibling isolation, reactive updates, child destruction, attach mapping, animation include/exclude, pluralization, empty override.',
);
