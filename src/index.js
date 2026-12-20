import yaml from 'js-yaml';

import { key_default } from './core/globals.js';
import { gen_cfg } from './core/config-builder.js';
import { gen_relay } from './core/relay.js';
import { content_disposition } from './core/sub-name.js';
import { MAX_FETCH_BYTES } from './core/utils.js';
import { nginx } from './pages/nginx.js';
import form_html from './pages/form.html';
import { gen_icon } from './pages/favicon.js';

export default {
  async fetch(request, env, ctx) {
    let key = (env.key || key_default).replace(/\W/g, '');
    let url = new URL(request.url);

    if (url.pathname.search(new RegExp('^(?:|\/*|(\/+index.html?)?)$')) != -1) {
      return nginx(200);
    }
    else if (url.pathname.search(new RegExp('^\/' + key + '($|\/)')) != -1) {
      const SUBINF = '/sub';   // 订阅转换接口
      let path = url.pathname.slice(key.length + 1);
      if (path.search(new RegExp('^(?:|\/(index.html?)?)$')) != -1) {
        // 模板里 __SUB_URL__ 是内联脚本的一段源码，替换进去的必须是带引号的字面量：
        // 拼裸 URL 会变成 `https://host/key/sub? + new URLSearchParams(...)`，
        // 整段脚本语法错误，页面上的按钮随之全部失效。
        let sub_url = JSON.stringify(url.origin + '/' + key + SUBINF + '?');
        return new Response(form_html.replace('__SUB_URL__', () => sub_url), {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Referrer-Policy': 'no-referrer' },
        });
      }
      else if (path == SUBINF) {
        let headers = { 'Cache-Control': 'private, no-store', 'Content-Type': 'text/plain; charset=utf-8' };
        let par = url.searchParams;
        let t = par.get('target');
        // 中继要把链接原样交给 api.v1.mk，所以留一份没有换行替换的
        let raw_u = par.get('url');
        if (raw_u && raw_u.length > MAX_FETCH_BYTES) {
          return new Response('subscription input too large.', { status: 413, headers });
        }
        let u = raw_u;
        if (u) {
          u = u.replaceAll('|', '\n');
        }

        const options = {};
        for (const name of ['udp', 'tfo', 'dns', 'rules', 'ovr', 'emoji']) {
          options[name] = par.get(name) || undefined;
        }
        for (const name of ['list', 'relay']) {
          options[name] = /^(1|true|on)$/i.test(par.get(name));
        }
        for (const name of ['ipv4', 'webrtc']) {
          options[name] = par.has(name) ? /^(1|true|on)$/i.test(par.get(name)) : !options.list;
        }
        if (options.list && options.webrtc) {
          return new Response('WebRTC protection requires a full configuration.', { status: 400, headers });
        }

        if (t == 'clash') {
          // 中继失败（api.v1.mk 不通、链接不是它认的 URL、返回的不是配置）就落回本地转换，
          // 客户端至少还有一份能用的配置
          let relay_result = null;
          if (raw_u && options.relay) {
            relay_result = await gen_relay(raw_u);
          }
          let x = await gen_cfg(relay_result ? relay_result.body : u, options);
          if (x != null) {
            let y = yaml.dump(x.data);
            let up = x.up;
            let dn = x.dn;
            let to = x.to;
            let ex = x.ex;
            if (!isNaN(up) && !isNaN(dn) && !isNaN(to) && !isNaN(ex)) {
              headers['Subscription-Userinfo'] = `upload=${up}; download=${dn}; total=${to}; expire=${ex}`;
            }
            if (relay_result) {
              let relay_ui = relay_result.headers['subscription-userinfo'];
              if (relay_ui) headers['Subscription-Userinfo'] = relay_ui;
              let relay_cd = relay_result.headers['content-disposition'];
              if (relay_cd) headers['Content-Disposition'] = relay_cd;
            }
            // 客户端拿它给新配置命名，否则名字就是 URL 末段「sub」
            let cd = content_disposition(x.sub_name, u);
            if (cd) {
              headers['Content-Disposition'] = cd;
            }
            return new Response(y, { status: 200, headers });
          } else {
            return new Response('no valid nodes.', { status: 404, headers });
          }
        } else {
          return new Response('unsupported target.', { status: 403, headers });
        }
      }
    }
    else if (url.pathname == '/favicon.ico') {
      return gen_icon();
    }
    return nginx(404);
  },

};
