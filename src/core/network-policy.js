// 节点入口遵循订阅指定的地址族，网站出口由分流和 DNS 控制。
function prepare_nodes(nodes, { udp, tfo }) {
  const overrides = {};
  for (const [key, value] of Object.entries({ udp, tfo })) {
    if (value !== undefined && value !== '2') {
      overrides[key] = /^(true|t|1|y|enable|on)$/i.test(value);
    }
  }
  return nodes
    .filter(node => node?.name)
    .map(node => ({ ...node, ...overrides }));
}

// 最后应用，防止校园网和远端规则先命中 DIRECT。
function apply_network_policy(cfg, { ipv4, webrtc }) {
  const rules = [];
  if (ipv4) {
    cfg.ipv6 = true;
    cfg.dns.ipv6 = false;
    // fake-ip 和 redir-host 会把目标还原成域名，远端可能再次选择 AAAA。
    // normal 返回真实 A 地址，嗅探只参与分流，不用 SNI 改写目的地址。
    cfg.dns['enhanced-mode'] = 'normal';
    cfg.sniffer['override-destination'] = false;
    // NodeSeek 在校园网明文 DNS 下可能拿到错误的 A 记录。
    cfg.dns['nameserver-policy'] ??= {};
    cfg.dns['nameserver-policy']['+.nodeseek.com'] = [
      'https://1.1.1.1/dns-query#🚀 节点选择',
      'https://1.0.0.1/dns-query#🚀 节点选择',
    ];
    rules.push('IP-CIDR6,::/0,REJECT,no-resolve');
  }
  if (webrtc) {
    // 系统代理无法接管 UDP，需要开启 TUN；但不一刀切拒绝全部 UDP，
    // 否则会拦掉微信图片/语音、QUIC、游戏和局域网流量，仅拦截常见 STUN/TURN 端口与域名。
    cfg.tun.enable = true;
    cfg.tun['strict-route'] = true;
    delete cfg.tun['route-exclude-address'];
    rules.push('DST-PORT,3478-3479/5349,REJECT',
      'DOMAIN-REGEX,(^|[.])(stun|turn)s?[0-9]*[.],REJECT');
  }
  cfg.rules.unshift(...rules);
}

export { prepare_nodes, apply_network_policy };
