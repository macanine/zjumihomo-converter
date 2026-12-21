export const clash_config = {
  "mixed-port": 7890,
  "socks-port": 7891,
  "redir-port": 7892,
  "tproxy-port": 7893,
  "port": 7894,
  "allow-lan": true,
  "mode": "Rule",
  "external-ui": "zashboard",
  "external-ui-url": 'https://ghfast.top/https://github.com/Zephyruso/zashboard/releases/latest/download/dist.zip',
  "secret": "123456",
  "external-controller": ":9090",
  "log-level": "info",
  "routing-mark": 6969,
  "tun": {
    "enable": false,
    "stack": "mixed",
    "auto-route": true,
    "auto-redirect": true,
    "auto-detect-interface": true,
    "dns-hijack": [
      "any:53",
      "tcp://any:53"
    ],
    "device": "mihomo",
    "mtu": 9000,
    "strict-route": false,
    "gso": true,
    "gso-max-size": 65536,
    "udp-timeout": 300,
    "iproute2-table-index": 2022,
    "iproute2-rule-index": 9000,
    "endpoint-independent-nat": false,
    "route-exclude-address": [
      "172.16.0.0/12",
      "192.168.0.0/16",
      "fc00::/7"
    ]
  },
  // DNS 上游全部采用纯 IP 加密协议（DoH / DoT），避免域名 bootstrap 循环和校园网
  // 对明文 UDP 53 端口的劫持：校内域名由 zju-override.yaml 的 nameserver-policy
  // 交给校内 DNS，代理节点域名走 proxy-server-nameserver，直连域名走 direct-nameserver，
  // 国内默认走阿里/腾讯 IP DoH，国外污染结果由 IP DoT/DoH fallback 校正。
  "dns": {
    "enable": true,
    "listen": "0.0.0.0:1053",
    "ipv6": true,
    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29",
      "223.6.6.6"
    ],
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "use-hosts": true,
    "proxy-server-nameserver": [
      "https://223.5.5.5/dns-query",
      "https://1.12.12.12/dns-query",
      "tls://223.5.5.5:853"
    ],
    "direct-nameserver": [
      "https://223.5.5.5/dns-query",
      "https://1.12.12.12/dns-query"
    ],
    "nameserver": [
      "https://223.5.5.5/dns-query",
      "https://1.12.12.12/dns-query"
    ],
    "fallback": [
      "tls://1.1.1.1:853",
      "tls://8.8.8.8:853",
      "https://1.1.1.1/dns-query"
    ],
    "fallback-filter": {
      "geoip": true,
      "geoip-code": "CN",
      "ipcidr": [
        "240.0.0.0/4",
        "0.0.0.0/32"
      ]
    },
    "fake-ip-filter-mode": "blacklist",
    // 名单以「绕过 mihomo 的进程也要能拿真实 IP」为准：本机/局域网、NTP、
    // Windows NCSI、STUN 与游戏主机 NAT、captive portal 检测。国内域名不逐条列，
    // 末尾的 geosite:cn 一并覆盖。注意不要放 '*'，否则 fake-ip 会被整体禁用。
    "fake-ip-filter": [
      "+.lan",
      "*.localdomain",
      "*.example",
      "*.invalid",
      "+.localhost",
      "*.test",
      "+.local",
      "*.home.arpa",
      "p.webshare.io",
      "time.*.com",
      "time.*.gov",
      "time.*.edu.cn",
      "time.*.apple.com",
      "time-ios.apple.com",
      "time1.*.com",
      "time2.*.com",
      "time3.*.com",
      "time4.*.com",
      "time5.*.com",
      "time6.*.com",
      "time7.*.com",
      "ntp.*.com",
      "ntp1.*.com",
      "ntp2.*.com",
      "ntp3.*.com",
      "ntp4.*.com",
      "ntp5.*.com",
      "ntp6.*.com",
      "ntp7.*.com",
      "*.time.edu.cn",
      "*.ntp.org.cn",
      "+.pool.ntp.org",
      "time1.cloud.tencent.com",
      "+.msftconnecttest.com",
      "+.msftncsi.com",
      "+.srv.nintendo.net",
      "*.n.n.srv.nintendo.net",
      "+.stun.playstation.net",
      "xbox.*.*.microsoft.com",
      "*.*.xboxlive.com",
      "xbox.*.microsoft.com",
      "xnotify.xboxlive.com",
      "+.battlenet.com.cn",
      "+.wotgame.cn",
      "+.wggames.cn",
      "+.wowsgame.cn",
      "+.wargaming.net",
      "proxy.golang.org",
      "stun.*.*",
      "stun.*.*.*",
      "+.stun.*.*",
      "+.stun.*.*.*",
      "+.stun.*.*.*.*",
      "+.stun.*.*.*.*.*",
      "heartbeat.belkin.com",
      "*.linksys.com",
      "*.linksyssmartwifi.com",
      "*.router.asus.com",
      "mesu.apple.com",
      "swscan.apple.com",
      "swquery.apple.com",
      "swdownload.apple.com",
      "swcdn.apple.com",
      "swdist.apple.com",
      "lens.l.google.com",
      "stun.l.google.com",
      "na.b.g-tun.com",
      "+.nflxvideo.net",
      "*.square-enix.com",
      "*.finalfantasyxiv.com",
      "*.ffxiv.com",
      "+.media.dssott.com",
      "shark007.net",
      "Mijia Cloud",
      "local.adguard.org",
      "+.sandai.net",
      "+.n0808.com",
      "*.direct",
      "cable.auth.com",
      "network-test.debian.org",
      "detectportal.firefox.com",
      "resolver1.opendns.com",
      "global.turn.twilio.com",
      "global.stun.twilio.com",
      "injections.adguard.org",
      "id6.me",
      "*.icitymobile.mobi",
      "PDC._msDCS.*.*",
      "DC._msDCS.*.*",
      "GC._msDCS.*.*",
      "+.cdn.nintendo.net",
      "+.battle.net",
      "+.pub.3gppnetwork.org",
      "+.services.googleapis.cn",
      "+.clientservices.googleapis.com",
      "+.googleapis.cn",
      "+.xn--ngstr-lra8j.com",
      "*.rockstargames.com",
      "geosite:cn"
    ]
  },
  "sniffer": {
    "enable": true,
    "override-destination": true,
    "sniff": {
      "http": {
        "ports": [
          80,
          8080
        ]
      },
      "tls": {
        "ports": [
          443,
          8443
        ]
      }
    },
    "skip-domain": [
      "courier.push.apple.com",
      "Mijia Cloud"
    ]
  },
  "proxies": null,
  // 策略组含一套为 ACL4SSR 预设预备的备用组（微软服务、电报信息、全球拦截……）。
  // 组装配置时会按「规则是否引用到」剪除没人用的组（config-builder.js 的
  // prune_unused_groups），内置规则下客户端里只会看到实际参与分流的组。
  "proxy-groups": [
    {
      "name": "🚀 节点选择",
      "type": "select",
      "proxies": [
        "♻️ 自动选择",
        "🔮 负载均衡",
        "✈ 故障切换",
        "DIRECT"
      ]
    },
    {
      "name": "♻️ 自动选择",
      "type": "url-test",
      "url": "http://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "proxies": null
    },
    {
      "url": "http://www.gstatic.com/generate_204",
      "interval": 500,
      "name": "🔮 负载均衡",
      "type": "load-balance",
      "proxies": null
    },
    {
      "url": "http://www.gstatic.com/generate_204",
      "interval": 500,
      "name": "✈ 故障切换",
      "type": "fallback",
      "proxies": null
    },
    {
      "name": "🌍 国外媒体",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "🎯 全球直连"
      ]
    },
    {
      "name": "📲 电报信息",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "🎯 全球直连"
      ]
    },
    {
      "name": "Ⓜ️ 微软服务",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "🎯 全球直连"
      ]
    },
    {
      "name": "🍎 苹果服务",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "🎯 全球直连"
      ]
    },
    {
      "name": "📢 谷歌FCM",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "🎯 全球直连"
      ]
    },
    // 内置表和 ACL4SSR 预设共用 AI 研究组。AI 服务挑 IP 地区，
    // 值得单独一个入口；其余代理类流量走下面的兜底组，不再单独分组。
    {
      "name": "🤖 AI 研究",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "🎯 全球直连"
      ]
    },
    {
      "name": "🎯 全球直连",
      "type": "select",
      "proxies": [
        "DIRECT",
        "🚀 节点选择",
        "♻️ 自动选择"
      ]
    },
    {
      "name": "🛑 全球拦截",
      "type": "select",
      "proxies": [
        "REJECT",
        "DIRECT"
      ]
    },
    {
      "name": "🍃 应用净化",
      "type": "select",
      "proxies": [
        "REJECT",
        "DIRECT"
      ]
    },
    // 内置规则表的兜底组：没被任何规则命中的流量都进这里。
    // 默认选中「节点选择」= 未匹配的走代理，这样内置表只需要列「要直连的」
    // 和「要单独挑节点的」，其余不必逐条列举（候选里也留了直连，方便一处切换）。
    {
      "name": "🐟 漏网之鱼",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "🎯 全球直连"
      ]
    }
  ]
};
