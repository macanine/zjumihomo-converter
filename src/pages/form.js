import { split_input, describe, combine, add_sources, dns_mode, subscription_url, import_url } from './form-model.js';

const by_id = id => document.getElementById(id);
const input = by_id('inputText');
const output = by_id('outputText');
const form = by_id('settings');
const history_list = by_id('histList');
const search = by_id('histSearch');
const tip = by_id('copied');
const error = by_id('inputError');
const history_key = 'zju.sub.history.v1';
const draft_key = 'zju.sub.draft.v1';
const storage_errors = new Set();
const items = new Map();
let fresh = [];
let dns_choice = '1';

function persist(key, value) {
  try {
    localStorage.setItem(key, value);
    storage_errors.delete(key);
  } catch {
    storage_errors.add(key);
  }
  by_id('storageNotice').hidden = !storage_errors.size;
  return !storage_errors.has(key);
}

function save_history() {
  return persist(history_key, JSON.stringify([...items.values()]));
}

function restore() {
  try { input.value = localStorage.getItem(draft_key) || ''; }
  catch { storage_errors.add(draft_key); }
  try {
    const saved = JSON.parse(localStorage.getItem(history_key) || '[]');
    if (!Array.isArray(saved)) throw new TypeError();
    for (const item of saved) {
      if (typeof item?.text !== 'string') continue;
      const info = describe(item.text);
      if (info) items.set(item.text, { ...info, text: item.text, selected: !!item.selected });
    }
  } catch { storage_errors.add(history_key); }
  by_id('storageNotice').hidden = !storage_errors.size;
  fresh = split_input(input.value);
}

function invalidate() {
  const { sources, duplicates } = combine(items, fresh);
  by_id('count').textContent = sources.length + ' 个来源';
  by_id('clearInput').hidden = !input.value;
  by_id('inputHint').textContent = fresh.length
    ? '输入 ' + fresh.length + ' 条' + (duplicates ? ' · 重复 ' + duplicates + ' 条' : '')
    : '自动去重，生成时保存到本机';
  tip.textContent = output.value ? '内容已更改，请重新生成' : '';
  output.value = '';
  by_id('outputPanel').hidden = true;
  by_id('copyBtn').disabled = true;
  error.hidden = true;
  input.removeAttribute('aria-invalid');
}

function edit() {
  fresh = split_input(input.value);
  persist(draft_key, input.value);
  invalidate();
}

function visible_rows() {
  return [...history_list.children].filter(row => !row.hidden);
}

function update_count() {
  const selected = [...items.values()].filter(item => item.selected).length;
  by_id('histCount').textContent = items.size ? selected + ' / ' + items.size : '0';
  by_id('histCount').setAttribute('aria-label', '已选 ' + selected + ' 条，共 ' + items.size + ' 条');
  const rows = visible_rows();
  by_id('histToggle').disabled = !rows.length;
  by_id('histToggle').textContent = (rows.length && rows.every(row => row.item.selected) ? '取消全选' : '全选')
    + (rows.length < items.size ? '匹配项' : '');
}

function filter_history() {
  const query = search.value.trim().toLowerCase();
  for (const row of history_list.children) row.hidden = !row.textContent.toLowerCase().includes(query);
  by_id('histNoResults').hidden = !items.size || !!visible_rows().length;
  update_count();
}

function render_history() {
  by_id('histControls').hidden = by_id('clearHistory').hidden = !items.size;
  by_id('histEmpty').hidden = !!items.size;
  const fragment = document.createDocumentFragment();
  for (const item of [...items.values()].reverse()) {
    const row = by_id('historyRow').content.firstElementChild.cloneNode(true);
    row.item = item;
    row.querySelector('input').checked = item.selected;
    row.querySelector('.kind').textContent = item.kind === 'sub' ? '订阅' : '节点';
    row.querySelector('.name').textContent = item.label;
    row.querySelector('button').setAttribute('aria-label', '删除 ' + item.label);
    fragment.append(row);
  }
  history_list.replaceChildren(fragment);
  filter_history();
}

function change_selection() {
  save_history();
  update_count();
  invalidate();
}

search.oninput = filter_history;
by_id('histToggle').onclick = () => {
  const rows = visible_rows();
  const selected = rows.some(row => !row.item.selected);
  for (const row of rows) row.querySelector('input').checked = row.item.selected = selected;
  change_selection();
};
history_list.onchange = event => {
  event.target.closest('li').item.selected = event.target.checked;
  change_selection();
};
history_list.onclick = event => {
  if (!event.target.closest('button')) return;
  const row = event.target.closest('li');
  const rows = visible_rows();
  const index = rows.indexOf(row);
  items.delete(row.item.text);
  save_history();
  render_history();
  invalidate();
  const remaining = visible_rows();
  (remaining[Math.min(index, remaining.length - 1)]?.querySelector('button') || by_id('historyHeading')).focus();
};
by_id('clearHistory').onclick = () => {
  if (!confirm('清空全部历史记录（包括未显示的条目）？此操作不可恢复。')) return;
  items.clear();
  search.value = '';
  save_history();
  render_history();
  invalidate();
  by_id('historyHeading').focus();
};

function settings() {
  return {
    list: by_id('lm').checked, ipv4: by_id('ipv4').checked, webrtc: by_id('webrtc').checked,
    relay: by_id('relay').checked, ovr: by_id('ovr').checked, rules: by_id('rules').value,
    emoji: by_id('emoji').value, dns: dns_choice, udp: form.elements.udp.value, tfo: form.elements.tfo.value,
  };
}

function sync_settings() {
  const opts = settings();
  const { list, ipv4, webrtc, relay, ovr } = opts;
  for (const id of ['rules', 'ovr', 'ipv4', 'webrtc']) by_id(id).disabled = list;
  const dns = by_id('dns');
  dns.disabled = list || ipv4 || webrtc;
  dns.value = dns_mode(opts) || dns_choice;
  by_id('dnsHint').textContent = list ? '仅完整配置可用' : dns.disabled ? '网络防护开启时自动使用完整 DNS' : '';
  by_id('relayHint').textContent = relay
    ? '完整来源及密钥会发给 api.v1.mk，失败时回退本地转换。'
    : '转换服务直接获取来源，不经过第三方中继。';
  by_id('ipHint').textContent = list ? '仅节点模式保留原始地址族。' : ipv4
    ? '保留 IPv6 节点入口，网站通过 IPv4 访问。'
    : '网站可使用双栈，www.nodeseek.com 仍用 IPv4。';
  by_id('rtcHint').textContent = list ? '仅节点模式不配置网络防护。' : webrtc
    ? '需开启 TUN。拦截常见 STUN / TURN，保留其他 UDP。'
    : '不启用 TUN 严格路由及 STUN / TURN 拦截。';
  by_id('summary').textContent = list ? '节点参数' : [
    by_id('rules').selectedOptions[0].textContent,
    ['关闭 DNS', '完整 DNS', '仅监听'][dns.value] || 'IPv4 DNS',
    ovr && '校园网覆写',
  ].filter(Boolean).join(' · ');
  by_id('settingsHint').textContent = list ? '仅输出节点，省略分流、DNS 与校园网覆写。'
    : '完整配置始终为 www.nodeseek.com 指定 IPv4。远端代理自行改写目标时，仍需服务端配合。';
  invalidate();
}

function fail(message) {
  error.textContent = message;
  error.hidden = false;
  input.setAttribute('aria-invalid', 'true');
  input.focus();
  return false;
}

function submit(generate) {
  const { sources, duplicates } = combine(items, fresh);
  if (!generate && !fresh.length) return fail('请先粘贴订阅或节点。');
  if (!sources.length) return fail('请粘贴订阅或勾选历史记录。');
  const pending = [];
  for (const [index, text] of fresh.entries()) {
    const info = describe(text);
    if (!info) return fail('第 ' + (index + 1) + ' 条无法识别，请检查公网订阅地址、节点格式或 Base64。');
    pending.push({ ...info, text });
  }
  const opts = settings();
  if (generate && !opts.relay && sources.some(text => /^(tuic|wireguard):/.test(text))) {
    return fail('TUIC 和 WireGuard 链接需要开启中继，也可以改用 Clash 订阅。');
  }
  // 整批校验通过后再写历史。浏览器拒绝保存时，保留原文让用户自行备份。
  if (pending.length) {
    add_sources(items, pending);
    if (save_history()) {
      input.value = '';
      fresh = [];
      persist(draft_key, '');
    }
    search.value = '';
    render_history();
    history_list.scrollTop = 0;
  }
  invalidate();
  const extra = duplicates ? '，已去重 ' + duplicates + ' 条' : '';
  if (!generate) {
    tip.textContent = '已加入当前组合' + extra;
    return true;
  }
  output.value = subscription_url(__SUB_URL__, sources, opts);
  by_id('outputPanel').hidden = false;
  by_id('copyBtn').disabled = false;
  tip.textContent = '已生成订阅链接' + extra;
  by_id('outputPanel').parentElement.scrollIntoView({ block: 'nearest' });
  return true;
}

form.onchange = event => {
  if (event.target.id === 'dns') dns_choice = event.target.value;
  sync_settings();
};
form.onreset = () => {
  dns_choice = '1';
  // reset 事件先于浏览器恢复默认值。
  setTimeout(sync_settings, 0);
};
form.onsubmit = event => event.preventDefault();
input.oninput = edit;
input.onkeydown = event => {
  if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    submit(true);
  }
};
by_id('clearInput').onclick = () => {
  input.value = '';
  edit();
  input.focus();
};
by_id('pasteBtn').onclick = async () => {
  try {
    const text = (await navigator.clipboard.readText()).trim();
    if (!text) return fail('剪贴板中没有文本。');
    input.value += (input.value.trim() ? '\n' : '') + text;
    edit();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  } catch {
    input.focus();
    tip.textContent = '无法读取剪贴板，请手动粘贴';
  }
};
by_id('histSave').onclick = () => submit(false);
by_id('generateBtn').onclick = () => submit(true);
by_id('importBtn').onclick = () => {
  if (!output.value && !submit(true)) return;
  location.href = import_url(output.value);
  tip.textContent = '已请求打开 Clash，也可复制链接手动导入';
};
by_id('copyBtn').onclick = async () => {
  const value = output.value;
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
    if (output.value === value) tip.textContent = '已复制链接';
  } catch {
    if (output.value !== value) return;
    output.focus();
    output.select();
    tip.textContent = '链接已选中，请手动复制';
  }
};
output.onclick = () => output.select();
by_id('theme').onclick = () => {
  const root = document.documentElement;
  root.dataset.bsTheme = root.dataset.bsTheme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('zju.sub.theme', root.dataset.bsTheme); } catch {}
};

restore();
render_history();
sync_settings();
