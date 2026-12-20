import { decodeBase64, decodeURIComponentSafe } from '../core/utils.js';
import { udp_default, tfo_default } from '../core/globals.js';


function decode_ss(ssLink) {
  const pre = 'ss://';
  const ssCiphers = new Set([
    "rc4-md5", "aes-128-gcm", "aes-192-gcm", "aes-256-gcm", "aes-128-cfb",
    "aes-192-cfb", "aes-256-cfb", "aes-128-ctr", "aes-192-ctr", "aes-256-ctr",
    "camellia-128-cfb", "camellia-192-cfb", "camellia-256-cfb", "bf-cfb",
    "chacha20-ietf-poly1305", "xchacha20-ietf-poly1305", "salsa20", "chacha20",
    "chacha20-ietf", "2022-blake3-aes-128-gcm", "2022-blake3-aes-256-gcm",
    "2022-blake3-chacha20-poly1305", "2022-blake3-chacha12-poly1305",
    "2022-blake3-chacha8-poly1305"
  ]);

  var datapart, password, cipher, server, port, name, ss, randomName, t0, t1, plugin, pl;

  if (!ssLink.startsWith(pre)) {
    return null;
  }
  try {
    datapart = ssLink.slice(pre.length);

    name = '';
    t0 = datapart.match(/(?<=#)\S+/);
    if (t0) {
      name = decodeURIComponentSafe(t0[0]);
      datapart = datapart.replace(/#.*/, '');
    }

    plugin = {};
    t0 = datapart.match(/(?<=\?)\S+/);
    if (t0) {
      datapart = datapart.replace(/\/?\?.*/, '');
      t0 = decodeURIComponentSafe(t0[0]);
      t0 = t0.replaceAll(';', '&');
      t0 = new URLSearchParams(t0);
      pl = t0.get('plugin');
      switch (pl) {
        case 'obfs-local':
        case 'simple-obfs':
          plugin['plugin'] = 'obfs';
          plugin['plugin-opts'] = {};
          t1 = t0.get('obfs');
          if (t1) plugin['plugin-opts']['mode'] = t1;
          t1 = t0.get('obfs-host');
          if (t1) plugin['plugin-opts']['host'] = t1;
          break;
        case 'v2ray-plugin':
        case 'gost-plugin':
          plugin['plugin'] = pl;
          plugin['plugin-opts'] = {};
          plugin['plugin-opts']['mode'] = t0.get('mode') || 'websocket';
          plugin['plugin-opts']['host'] = t0.get('host') || '';
          plugin['plugin-opts']['path'] = t0.get('path') || '';
          t1 = t0.get('tls');
          plugin['plugin-opts']['tls'] = (t1 != null);
          t1 = t0.get('mux');
          plugin['plugin-opts']['mux'] = (t1 != null && (!/0|off|false/i.test(t1)));
          plugin['plugin-opts']['skip-cert-verify'] = true;
          break;
        case 'shadow-tls':
        case 'restls':
          plugin['plugin'] = pl;    // TODO
          break;
      }
    }

    // 兼容整串编码和仅凭据编码。密码可含冒号及 @，IPv6 地址也可含冒号。
    const legacy = !datapart.includes('@');
    const body = legacy ? decodeBase64(datapart) : datapart;
    if (!body) return null;
    const at = body.lastIndexOf('@');
    if (at < 1) return null;
    const credentials = legacy ? body.slice(0, at) : decodeBase64(body.slice(0, at));
    const separator = credentials?.indexOf(':');
    if (!credentials || separator < 1) return null;
    cipher = credentials.slice(0, separator);
    password = credentials.slice(separator + 1);
    const endpoint = body.slice(at + 1).match(/^(.+):(\d{1,5})\/?$/);
    if (!endpoint) return null;
    server = endpoint[1].replace(/^\[|\]$/g, '');
    port = Number(endpoint[2]);
    if (!server || port > 65535 || !password) return null;
  } catch (e) {
    console.warn("SS decode error");
    return null;
  }

  if (!port || !cipher || !ssCiphers.has(cipher.toLowerCase())) return null;
  randomName = `ss-${Math.random().toString(36).substring(2, 12)}`;

  ss = { name: name || randomName, type: "ss", server: server, port: port, cipher: cipher, password: password, ...plugin, udp: udp_default, tfo: tfo_default };

  return ss;
}

export { decode_ss };
