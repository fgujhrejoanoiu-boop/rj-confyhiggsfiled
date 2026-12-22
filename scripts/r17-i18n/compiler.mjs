/** Compile static JS r17msg markers and translation catalogs. Never execute source. */
import { parse as parseJs } from 'acorn';
import { parse as parseIcu, TYPE } from '@formatjs/icu-messageformat-parser';
import { IntlMessageFormat } from 'intl-messageformat';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const KEY = /^[A-Za-z][A-Za-z0-9_.-]{0,127}$/;
const MAX_GZIP = 15360;
const deny = new Set(['constructor', 'prototype', '__proto__']);
const plain = value => value !== null && typeof value === 'object'
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
function key(value) {
  if (typeof value !== 'string' || !KEY.test(value) || deny.has(value))
    throw new Error('Invalid message or argument key');
  return value;
}
function text(value) {
  if (typeof value !== 'string' || value.length > 2048)
    throw new Error('Invalid message string');
  return value;
}
export function extractSource(source) {
  if (typeof source !== 'string' || Buffer.byteLength(source) > 500_000)
    throw new Error('Source size limit');
  const result = Object.create(null);
  const found = parseJs(source, { ecmaVersion: 2024, sourceType: 'module' });
  const pending = [found];
  let nodes = 0;
  while (pending.length) {
    const node = pending.pop();
    if (++nodes > 100000) throw new Error('Source node limit');
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier'
      && node.callee.name === 'r17msg') {
      if (node.arguments.length !== 2 || node.arguments.some(x => x.type !== 'Literal'))
        throw new Error('r17msg requires literal ID and default');
      const id = key(node.arguments[0].value);
      const message = text(node.arguments[1].value);
      if (Object.hasOwn(result, id) && result[id] !== message)
        throw new Error('Conflicting source message');
      result[id] = message;
      if (Object.keys(result).length > 500) throw new Error('Message count limit');
    }
    for (const val of Object.values(node)) {
      if (Array.isArray(val)) {
        for (const member of val) if (member?.type) pending.push(member);
      } else if (val?.type) pending.push(val);
    }
  }
  if (!Object.keys(result).length) throw new Error('No static messages');
  return result;
}

function astAndContract(message) {
  const ast = parseIcu(text(message), { requiresOtherClause: true });
  const contracts = new Map();
  let total = 0;
  function visit(nodes, depth) {
    if (depth > 16) throw new Error('ICU nesting limit');
    for (const node of nodes) {
      if (++total > 256) throw new Error('ICU node limit');
      if (node.type === TYPE.tag) throw new Error('Rich markup not supported');
      if ([TYPE.literal, TYPE.pound].includes(node.type)) continue;
      const name = key(node.value);
      const choice = node.type === TYPE.select || node.type === TYPE.plural;
      const selectors = choice ? Object.keys(node.options).sort() : [];
      if (selectors.some(x => deny.has(x))) throw new Error('Invalid ICU selector');
      const kind = JSON.stringify([
        node.type,
        node.pluralType ?? null,
        node.offset ?? null,
        node.type === TYPE.select ? selectors : selectors.filter(x => x.startsWith('=')),
      ]);
      const prior = contracts.get(name) ?? new Set();
      prior.add(kind);
      contracts.set(name, prior);
      if (choice) for (const option of Object.values(node.options)) visit(option.value, depth+1);
    }
  }
  visit(ast, 0);
  const signature = JSON.stringify([...contracts].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([name,kinds]) => [name,[...kinds].sort()]));
  return { ast, signature };
}

export function compileLocale(source, translations, locale) {
  if (!plain(source) || !plain(translations)) throw new Error('Catalog object required');
  const ids = Object.keys(source).sort();
  if (!ids.length || ids.length > 500 ||
      JSON.stringify(ids) !== JSON.stringify(Object.keys(translations).sort()))
    throw new Error('Translation key mismatch');
  if (typeof locale !== 'string' || locale.length > 35) throw new Error('Invalid locale');
  const canonical = Intl.getCanonicalLocales(locale)[0];
  if (!Intl.NumberFormat.supportedLocalesOf([canonical]).length)
    throw new Error('Unsupported locale');
  const direction = new Intl.Locale(canonical).getTextInfo().direction;
  const messages = Object.create(null);
  for (const id of ids) {
    key(id);
    const reference = astAndContract(source[id]);
    const translated = astAndContract(translations[id]);
    if (reference.signature !== translated.signature)
      throw new Error('ICU argument contract mismatch: '+id);
    messages[id] = translated.ast;
  }
  const json = Buffer.from(JSON.stringify({ locale: canonical, direction, messages }));
  const gzip = gzipSync(json, { level: 9, mtime: 0 });
  if (gzip.length >= MAX_GZIP) throw new Error('Compiled locale exceeds gzip budget');
  return { json, gzip, sha256: createHash('sha256').update(json).digest('hex') };
}

export function formatMessage(bundle, id, values) {
  // bundle must be the verified compiler output, never an arbitrary client AST.
  key(id);
  if (!plain(values) || !Object.hasOwn(bundle.messages, id)) throw new Error('Invalid message');
  const safe = Object.create(null);
  for (const [name, value] of Object.entries(values)) {
    key(name);
    if (!['string','number'].includes(typeof value) ||
      (typeof value === 'number' && !Number.isFinite(value)) ||
      (typeof value === 'string' && value.length > 2048)) throw new Error('Invalid argument');
    safe[name] = value;
  }
  const result = new IntlMessageFormat(bundle.messages[id], bundle.locale).format(safe);
  if (typeof result !== 'string' || result.length > 10000) throw new Error('Invalid formatted output');
  return result;
}
