import test from 'node:test';
import assert from 'node:assert/strict';
import yaml from 'js-yaml';
import worker from '../dist/_worker.js';

// 通过固定响应验证 DoH 与订阅来源相互独立，单元测试不依赖公网。
const doh = 'https://cloudflare-dns.com/dns-query?name=www.nodeseek.com&type=A';
test.beforeEach(t => {
  t.mock.method(globalThis, 'fetch', async req => {
    assert.equal(req.url, doh);
    return Response.json({ Status: 0, Answer: [
      { name: 'www.nodeseek.com', type: 1, data: '104.26.11.72' },
      { name: 'www.nodeseek.com', type: 28, data: '2001:db8::1' },
      { name: 'other.org', type: 1, data: '1.2.3.4' },
      { name: 'www.nodeseek.com', type: 1, data: '127.0.0.1' },
    ] });
  });
});

const b64 = text => Buffer.from(text).toString('base64url');
const v6 = 'trojan://test@[2001:db8::1]:443#ipv6';
const ss = 'ss://' + b64('aes-256-gcm:p:a@ss') + '@[2001:db8::2]:8388#ss6';
const ssr = 'ssr://' + b64('2001:db8::3:8080:origin:aes-128-cfb:plain:' + b64('pw'));
const mixed = [v6, ss, ssr, 'trojan://test@example.org:443#domain'].join('|');

async function request(query, url = mixed) {
  const params = new URLSearchParams({ target: 'clash', url, ...query });
  return worker.fetch(new Request('https://example.org/sub/sub?' + params), {}, {});
}

async function config(query) {
  const response = await request(query);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  return yaml.load(await response.text());
}

test('显式关闭两项防护后保留 DNS 选项，SS 密码和 IPv6 地址不截断', async () => {
  const cfg = await config({ ovr: '0', dns: '0', ipv4: '0', webrtc: '0' });
  assert.equal(cfg.dns, undefined);
  assert.equal(cfg.tun.enable, false);
  assert.equal(cfg.proxies.length, 4);
  assert.equal(cfg.proxies[1].password, 'p:a@ss');
  assert.equal(cfg.proxies[1].server, '2001:db8::2');
  assert.equal(cfg.proxies[2].server, '2001:db8::3');
});

test('联合防护先于校园网规则，强制完整 DNS，不污染后续请求', async () => {
  const cfg = await config({ ipv4: '1', webrtc: 'true', dns: '0' });
  assert.equal(cfg.ipv6, true);
  assert.equal(cfg.dns['enhanced-mode'], 'normal');
  assert.equal(cfg.sniffer['override-destination'], false);
  assert.equal(cfg.dns.ipv6, false);
  assert.equal(cfg.dns.enable, true);
  assert.equal(cfg.tun.enable, true);
  assert.equal(cfg.tun['strict-route'], true);
  assert.equal(cfg.tun['route-exclude-address'], undefined);
  assert.deepEqual(cfg.rules.slice(0, 3), [
    'IP-CIDR6,::/0,REJECT,no-resolve',
    'DST-PORT,3478-3479/5349,REJECT',
    'DOMAIN-REGEX,(^|[.])(stun|turn)s?[0-9]*[.],REJECT',
  ]);
  assert.ok(!cfg.rules.includes('NETWORK,UDP,REJECT'));
  assert.ok(cfg.proxies.filter(node => node.type !== 'direct').every(node => node['ip-version'] === undefined));
  assert.ok(cfg.proxies.some(node => node.name === 'ZJUconnect'));
  assert.ok(cfg['proxy-groups'].some(group => group.proxies.includes('ipv6')));
  const normal = await config({ ipv4: '0', webrtc: '0' });
  assert.equal(normal.dns.ipv6, true);
  assert.equal(normal.tun.enable, false);
  assert.equal(normal['proxy-groups'].find(g => g.name === '🎯 全球直连').proxies[0], 'DIRECT');
  assert.ok(!normal.proxies.some(node => node.type === 'direct'));
});

test('微信图片和国内网站通过 IPv4 直连，直连出口不混进测速、代理或校园网组', async () => {
  for (const options of [{}, { ovr: '0', webrtc: '0' }, { rules: 'unknown' }]) {
    const cfg = await config(options);
    const groups = cfg['proxy-groups'];
    const direct = groups.find(g => g.name === '🎯 全球直连');
    const name = direct.proxies[0];
    assert.deepEqual(cfg.proxies.find(p => p.name === name), {
      name, type: 'direct', 'ip-version': 'ipv4', udp: true,
    });
    assert.deepEqual(groups.filter(g => g.proxies.includes(name)), [direct]);
    assert.ok(!direct.proxies.includes('DIRECT'));
    assert.ok(cfg.rules.includes('GEOIP,CN,🎯 全球直连'));
    if (!options.rules) {
      for (const domain of ['qpic.cn', 'qlogo.cn', 'qq.com', 'gtimg.com', 'weixin.com', 'zhihu.com']) {
        const i = cfg.rules.indexOf('DOMAIN-SUFFIX,' + domain + ',🎯 全球直连');
        assert.ok(i >= 0 && i < cfg.rules.indexOf('GEOIP,CN,🎯 全球直连'), domain);
        assert.deepEqual(cfg.dns['nameserver-policy']['+.' + domain], cfg.dns.nameserver);
      }
      assert.ok(cfg.dns.fallback.length > 0);
      assert.equal(cfg.dns['nameserver-policy']['+.cn'], undefined);
    }
    if (options.ovr !== '0') {
      assert.deepEqual(groups.find(g => g.name === '🏫 校园网').proxies, ['DIRECT', 'ZJUconnect']);
      assert.ok(cfg.dns['nameserver-policy']['+.zju.edu.cn'].includes('10.10.0.21#🏫 校园网'));
    }
  }
});

test('订阅与 IPv4 直连出口同名时保留原节点', async () => {
  const name = 'IPv4 直连';
  const cfg = yaml.load(await (await request({}, 'trojan://test@example.org:443#' + name)).text());
  const direct = cfg['proxy-groups'].find(g => g.name === '🎯 全球直连');
  assert.equal(cfg.proxies.find(p => p.name === name).type, 'trojan');
  assert.equal(cfg.proxies.find(p => p.name === direct.proxies[0]).type, 'direct');
  assert.notEqual(direct.proxies[0], name);
});

test('仅节点保留双栈和域名，纯 IPv6 入口也能使用', async () => {
  const cfg = await config({ list: 'true', ipv4: '1' });
  assert.deepEqual(Object.keys(cfg), ['proxies']);
  assert.deepEqual(cfg.proxies.map(node => node.server), ['2001:db8::1', '2001:db8::2', '2001:db8::3', 'example.org']);
  assert.equal(cfg.proxies[0]['ip-version'], undefined);
  assert.equal((await request({ list: 'true', webrtc: '1' })).status, 400);
  const full = yaml.load(await (await request({}, v6)).text());
  assert.equal(full.proxies[0].server, '2001:db8::1');
  assert.equal(full.dns.ipv6, false);
  assert.equal(full.tun['strict-route'], true);
  assert.ok(!full.rules.includes('NETWORK,UDP,REJECT'));
  assert.ok(full.rules.includes('DST-PORT,3478-3479/5349,REJECT'));
  assert.deepEqual(Object.keys(await config({ list: 'true' })), ['proxies']);
});

test('表单默认勾选中继，旧接口省略参数或显式关闭时仍直接解析', async t => {
  const page = await worker.fetch(new Request('https://example.org/sub'), {}, {});
  assert.match(await page.text(), /<input[^>]*id="relay"[^>]*\bchecked\b/);
  const fetch_mock = t.mock.method(globalThis, 'fetch', async () => new Response('unavailable', { status: 503 }));
  await config({});
  await config({ relay: '0' });
  assert.ok(fetch_mock.mock.calls.every(c => c.arguments[0].url === doh));
  const fallback = await config({ relay: '1', ipv4: '1', ovr: '0' });
  const others = fetch_mock.mock.calls.filter(c => c.arguments[0].url !== doh);
  assert.equal(others.length, 1);
  assert.ok(fallback.hosts['www.nodeseek.com'].every(ip => /^([0-9]+[.]){3}[0-9]+$/.test(ip)));
  const endpoint = new URL(others[0].arguments[0].url);
  assert.equal(endpoint.hostname, 'api.v1.mk');
  assert.equal(endpoint.searchParams.get('url'), mixed);
  assert.equal(fallback.proxies.filter(p => p.type !== 'direct').length, 4);
});

test('完整配置始终为 www.nodeseek.com 固定 IPv4 目标，保留节点选择和 IPv6 入口', async () => {
  for (const options of [{}, { ipv4: '0' }, { ipv4: '0', webrtc: '0', dns: '0', ovr: '0' }]) {
    const cfg = await config(options);
    assert.deepEqual(cfg.hosts['www.nodeseek.com'], ['104.26.11.72']);
    assert.ok(cfg.rules.some(r => /^(DOMAIN,www[.]|DOMAIN-SUFFIX,)nodeseek[.]com,🚀 节点选择$/.test(r)));
    if (cfg.dns?.['enhanced-mode'] === 'fake-ip') assert.ok(cfg.dns['fake-ip-filter'].includes('www.nodeseek.com'));
    assert.equal(cfg.proxies[0].server, '2001:db8::1');
  }
});

test('NodeSeek 在强制 IPv4 模式走节点选择，不受校园覆写和本地真实地址干扰', async () => {
  for (const ovr of ['0', '1']) {
    const cfg = await config({ ipv4: '1', ovr });
    const rule = 'DOMAIN-SUFFIX,nodeseek.com,🚀 节点选择';
    assert.deepEqual(cfg.rules.filter(r => r.includes('nodeseek.com')), [rule]);
    assert.ok(cfg.rules.indexOf(rule) < cfg.rules.findIndex(r => r.startsWith('GEOIP,')));
    assert.ok(cfg['proxy-groups'].some(group => group.name === '🚀 节点选择'));
    assert.ok(!cfg.dns['fake-ip-filter'].includes('+.nodeseek.com'));
    assert.ok(cfg.dns['nameserver-policy']['+.nodeseek.com'].every(url => url.startsWith('https://') && url.endsWith('#🚀 节点选择')));
  }
});

test('表单默认勾选两项防护，节点自带的 IPv6 偏好保持不变', async () => {
  const page = await worker.fetch(new Request('https://example.org/sub'), {}, {});
  const html = await page.text();
  for (const key of ['ipv4', 'webrtc']) assert.match(html, new RegExp('id="' + key + '" checked'));
  const source = yaml.dump({ proxies: [{
    name: 'dual', type: 'http', server: 'example.org', port: 8080, 'ip-version': 'ipv6-prefer'
  }] });
  const cfg = yaml.load(await (await request({}, source)).text());
  assert.equal(cfg.proxies[0]['ip-version'], 'ipv6-prefer');
  assert.equal(cfg.ipv6, true);
  assert.equal(cfg.dns.ipv6, false);
});
