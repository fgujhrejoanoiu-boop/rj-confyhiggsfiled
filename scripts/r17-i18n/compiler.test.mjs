import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { extractSource, compileLocale, formatMessage } from './compiler.mjs';

const source = extractSource(`
  // r17msg('ignored', 'not real');
  const welcome = r17msg("welcome", "Hello {name}");
  const count = r17msg("count", "{n, plural, =0 {None} one {# item} other {# items}}");
  const welcome2 = r17msg("welcome", "Hello {name}");
`);
const ar = {welcome:'أهلاً {name}',count:'{n, plural, =0 {لا شيء} one {عنصر} two {عنصران} few {# عناصر} other {# عنصر}}'};
test('static extraction and actual ICU plural / RTL', () => {
  assert.deepEqual(Object.keys(source).sort(), ['count','welcome']);
  const compiled=compileLocale(source,ar,'ar-SA');
  assert.equal(compiled.sha256, createHash('sha256').update(compiled.json).digest('hex'));
  assert.deepEqual(gunzipSync(compiled.gzip), compiled.json);
  assert.deepEqual(compileLocale(source,ar,'ar-SA').gzip,compiled.gzip);
  const bundle=JSON.parse(compiled.json);
  assert.equal(bundle.direction,'rtl');
  assert.equal(formatMessage(bundle,'count',{n:2}), 'عنصران');
  assert.equal(formatMessage(bundle,'count',{n:0}), 'لا شيء');
  assert.equal(formatMessage(bundle,'welcome',{name:'<img>'}), 'أهلاً <img>');
  assert.equal(JSON.parse(compileLocale(source,source,'ar-Latn').json).direction,'ltr');
  console.log('Compiled Arabic bytes:',compiled.gzip.length);
});
test('reject dynamic/conflicting markers, missing keys, syntax and arg drift', () => {
  assert.throws(()=>extractSource('r17msg(id,"hello")'),/literal/);
  assert.throws(()=>extractSource('r17msg("x","a");r17msg("x","b")'),/Conflicting/);
  assert.throws(()=>compileLocale(source,{welcome:'hello'},'en'),/key mismatch/);
  assert.throws(()=>compileLocale(source,{...ar,welcome:'{name, plural, one {a}}'},'ar'));
  assert.throws(()=>compileLocale(source,{...ar,welcome:'{different}'},'ar'),/contract/);
  assert.throws(()=>compileLocale(source,{...ar,welcome:'<b>{name}</b>'},'ar'),/markup/);
  assert.throws(()=>compileLocale(source,{...ar,count:'{n, plural, other {#}}'},'ar'),/contract/);
  assert.throws(()=>formatMessage(JSON.parse(compileLocale(source,ar,'ar').json),'welcome',{}));
});
test('real gzip ceiling', () => {
  const large = Object.fromEntries(Array.from({length:80},(_,i)=>['key'+i,
     Array.from({length:30},(_,j)=>createHash('sha256').update(i+':'+j).digest('hex')).join(' ')]));
  assert.throws(()=>compileLocale(large,large,'en'),/gzip budget/);
});
