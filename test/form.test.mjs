import test from 'node:test';
import assert from 'node:assert/strict';
import { split_input, describe, combine, add_sources, dns_mode, subscription_url, import_url } from '../src/pages/form-model.js';
import worker from '../dist/_worker.js';

const endpoint = 'https://example.org/sub/sub?';
const defaults = { emoji: '1', udp: '2', tfo: '2', dns: '1', rules: 'builtin', relay: true, ipv4: true, webrtc: true, ovr: true };
const sub = 'https://example.org/path?token=abc&x=1+2';
const node = 'trojan://pw@[2001:db8::1]:443#香港';
const base64 = value => Buffer.from(value).toString('base64url');

test('换行、竖线及折行 Base64 正确拆分，连续的独立订阅不合并', () => {
  const encoded = base64(node);
  assert.deepEqual(split_input('  ' + sub + '\r\n | ' + encoded.slice(0, 10) + '\n' + encoded.slice(10) + ' | ' + node), [sub, encoded, node]);
  assert.deepEqual(split_input(encoded + '\n' + encoded), [encoded, encoded]);
  assert.equal(describe(encoded).label, 'Base64 订阅');
});

test('历史标签不暴露凭据，验证地址和常用节点', () => {
  assert.equal(describe(sub).label, 'example.org');
  assert.equal(describe(node).label, 'trojan · 香港');
  assert.equal(describe('hy2://secret@node.example.org').label, 'hy2 · node.example.org');
  assert.equal(describe('ss://' + base64('aes-256-gcm:pw') + '@example.org:8388').label, 'ss');
  assert.equal(describe('vmess://' + base64(JSON.stringify({ id: 'uuid', add: 'example.org', ps: '节点' }))).label, 'vmess · 节点');
  for (const input of ['bad', 'http://127.0.0.1', 'https://user:pw@example.org', 'vmess://?', 'ss://bad', 'vless://###']) {
    assert.equal(describe(input), null);
  }
});

test('组合顺序在保存前后保持一致，重复粘贴不增加来源', () => {
  const items = new Map();
  add_sources(items, [{ text: node }, { text: sub }]);
  items.get(node).selected = false;
  const fresh = [sub, node, node];
  assert.deepEqual(combine(items, fresh), { sources: [sub, node], duplicates: 2 });
  add_sources(items, fresh.map(text => ({ text })));
  assert.deepEqual(combine(items, []).sources, [sub, node]);
});

test('生成与导入链接只编码一次，默认防护和中继保留，UDP 可独立配置', () => {
  const url = subscription_url(endpoint, [sub, node], { ...defaults, udp: '1' });
  assert.deepEqual(Object.fromEntries(new URL(url).searchParams), {
    target: 'clash', url: sub + '|' + node, emoji: '1', relay: '1', udp: '1',
    ipv4: '1', webrtc: '1', dns: '1', rules: 'builtin',
  });
  assert.equal(import_url(url), 'clash://install-config?url=' + encodeURIComponent(url));
});

test('仅节点省略所有完整配置参数，关闭防护后恢复手选 DNS', () => {
  const opts = { ...defaults, relay: false, list: true, dns: '2', ovr: false, tfo: '0' };
  const params = options => new URL(subscription_url(endpoint, [node], options)).searchParams;
  assert.deepEqual(Object.fromEntries(params(opts)), { target: 'clash', url: node, list: 'true', emoji: '1', tfo: '0' });
  assert.equal(dns_mode(opts), null);
  opts.list = false;
  assert.equal(dns_mode(opts), 'normal');
  opts.ipv4 = false;
  assert.equal(dns_mode(opts), '1');
  opts.webrtc = false;
  assert.equal(dns_mode(opts), '2');
  for (const key of ['ipv4', 'webrtc', 'ovr']) assert.equal(params(opts).get(key), '0');
  assert.equal(params(opts).get('dns'), '2');
});

test('构建后样式、插画、交互全部内联，脚本引用的控件存在且 ID 唯一', async () => {
  const response = await worker.fetch(new Request('https://demo.example.org/private/'), { key: 'private' }, {});
  const html = await response.text();
  assert.match(html, /https:\/\/demo\.example\.org\/private\/sub\?/);
  assert.doesNotMatch(html, /__FORM_|__LANDSCAPE__|__SUB_URL__|<script[^>]+src=|rel="stylesheet"/);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of html.matchAll(/by_id\(["']([^"']+)["']\)/g)) assert.ok(ids.includes(id), id);
});
