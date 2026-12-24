import { isValidUrl } from '../core/utils.js';

function decode(value) {
  try {
    const bytes = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes, c => c.charCodeAt(0)));
  } catch {
    return '';
  }
}

function is_base64(text) {
  return /^[\w+/-]+=*$/.test(text) && /:\/\/|proxies:/.test(decode(text));
}

export function split_input(value) {
  return value.trim().split('|').flatMap(part => {
    const rows = part.split(/[\r\n]+/).map(line => line.trim()).filter(Boolean);
    // 先区分多份独立订阅与被编辑器折行的一份 Base64。
    if (rows.length > 1 && !rows.every(is_base64)) {
      const compact = rows.join('');
      if (is_base64(compact)) return [compact];
    }
    return rows;
  });
}

// 历史标签不显示完整链接、订阅路径、查询参数或认证字段。
export function describe(text) {
  const protocol = text.match(/^([a-z0-9+.-]+):\/\/(.+)$/)?.[1];
  if (!protocol) return is_base64(text) ? { kind: 'sub', label: 'Base64 订阅' } : null;
  if (protocol === 'http' || protocol === 'https') {
    if (!isValidUrl(text) || /\s/.test(text)) return null;
    return { kind: 'sub', label: new URL(text).hostname };
  }
  if (!['ss', 'ssr', 'vmess', 'trojan', 'vless', 'hy2', 'hysteria', 'hysteria2', 'tuic', 'wireguard'].includes(protocol)) return null;
  const [address, fragment] = text.split('#');
  let name;
  try {
    if (protocol === 'vmess') {
      const node = JSON.parse(decode(address.slice(8)));
      if (!node?.id || !node.add) return null;
      name = node.ps;
    } else if (protocol === 'ssr') {
      if (!decode(address.slice(6)).includes(':')) return null;
    } else if (protocol === 'ss') {
      const raw = address.slice(5).split('?')[0];
      const server = raw.includes('@') ? raw : decode(raw);
      if (!server.includes('@') || !new URL('ss://' + server).port) return null;
    } else if (protocol !== 'wireguard') {
      const url = new URL(address);
      if (!url.hostname || (['trojan', 'vless'].includes(protocol) && !url.username)) return null;
      name = url.host;
    }
  } catch { return null; }
  if (fragment) {
    try { name = decodeURIComponent(fragment); } catch { name = fragment; }
  }
  return { kind: 'node', label: name ? protocol + ' · ' + name : protocol };
}

export function combine(items, fresh) {
  const selected = [...items.values()].filter(item => item.selected).map(item => item.text);
  const sources = [...new Set([...selected, ...fresh])];
  return { sources, duplicates: selected.length + fresh.length - sources.length };
}

export function add_sources(items, fresh) {
  // 已选的条目保持原顺序。再次粘贴之前未选的条目时，按这次的输入顺序追加。
  for (const item of fresh) {
    if (items.get(item.text)?.selected) continue;
    items.delete(item.text);
    items.set(item.text, { ...item, selected: true });
  }
  for (const [text, item] of items) {
    if (items.size <= 500) break;
    if (!item.selected) items.delete(text);
  }
}

export function dns_mode(settings) {
  if (settings.list) return null;
  if (settings.ipv4) return 'normal';
  return settings.webrtc ? '1' : settings.dns;
}

export function subscription_url(endpoint, sources, options) {
  const params = new URLSearchParams({ target: 'clash', url: sources.join('|'), emoji: options.emoji });
  if (options.relay) params.set('relay', '1');
  for (const key of ['udp', 'tfo']) {
    if (options[key] !== '2') params.set(key, options[key]);
  }
  if (options.list) {
    params.set('list', 'true');
  } else {
    for (const key of ['ipv4', 'webrtc']) params.set(key, options[key] ? '1' : '0');
    params.set('rules', options.rules);
    const dns = dns_mode(options);
    params.set('dns', dns === 'normal' ? '1' : dns);
    if (!options.ovr) params.set('ovr', '0');
  }
  return endpoint + params.toString();
}

export function import_url(url) {
  // Clash Verge 把 url= 后的整段当成订阅地址。
  return 'clash://install-config?url=' + encodeURIComponent(url);
}
