import { fetch_text_limited, isValidUrl } from './utils.js';

export const NODESEEK_HOST = 'www.nodeseek.com';
const endpoint = 'https://cloudflare-dns.com/dns-query?name=' + NODESEEK_HOST + '&type=A';
// 转换服务无法联网时仍输出 IPv4。2026-12-24 经 Cloudflare 和 Google DoH 交叉核对。
const fallback = ['104.26.10.72', '104.26.11.72', '172.67.70.75'];

// 内置 DIRECT 和代理都可能自行解析域名。mihomo 会把 hosts 中的地址作为 TCP
// 目标交给节点，浏览器仍使用原域名做 TLS 校验。只查固定域名，不传用户来源。
export async function nodeseek_addresses() {
  try {
    const { text } = await fetch_text_limited(endpoint, {
      headers: { Accept: 'application/dns-json' }, timeout: 1200, maxBytes: 16384,
    });
    const result = JSON.parse(text);
    if (result?.Status === 0 && Array.isArray(result.Answer)) {
      const addresses = result.Answer
        .filter(r => r?.type === 1 && [NODESEEK_HOST, NODESEEK_HOST + '.'].includes(r.name))
        .map(r => r.data)
        .filter(ip => typeof ip === 'string' && /^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip)
          && isValidUrl('https://' + ip) && new URL('https://' + ip).hostname === ip);
      if (addresses.length) return [...new Set(addresses)];
    }
  } catch {
    // 超时或响应异常不影响其他域名和节点生成。
  }
  return fallback;
}
