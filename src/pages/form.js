const by_id = id => document.getElementById(id);
const input = by_id('inputText');
const output = by_id('outputText');
const history_list = by_id('histList');
const tip = by_id('copied');
const history_key = 'zju.sub.history.v1';
const draft_key = 'zju.sub.draft.v1';
const storage_errors = new Set();
const items = new Map();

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

function decode_base64(value) {
  try {
    const bytes = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(bytes, c => c.charCodeAt(0)));
  } catch {
    return '';
  }
}

function split_input(value) {
  return value.trim().split('|').flatMap(part => {
    const compact = part.replace(/\s/g, '');
    if (/^[\w+/-]+=*$/.test(compact) && /:\/\/|proxies:/.test(decode_base64(compact))) {
      return [compact];
    }
    return part.split(/[\r\n]+/).map(line => line.trim()).filter(Boolean);
  });
}

// 标签不展示订阅路径、查询参数或未解码的节点凭据。
function describe(text) {
  const protocol = text.match(/^([\w+.-]+):\/\/(.+)$/)?.[1];
  if (!protocol) {
    if (/:\/\/|proxies:/.test(decode_base64(text))) return { kind: 'sub', label: 'Base64 订阅' };
    return null;
  }
  if (['http', 'https'].includes(protocol)) {
    try { return { kind: 'sub', label: new URL(text).hostname }; } catch { return null; }
  }
  if (!['ss', 'ssr', 'vmess', 'trojan', 'vless', 'hy2', 'hysteria', 'hysteria2', 'tuic', 'wireguard'].includes(protocol)) return null;
  let name = text.split('#')[1];
  try {
    if (name) name = decodeURIComponent(name);
    else if (protocol === 'vmess') name = JSON.parse(decode_base64(text.slice(8))).ps;
    else if (text.includes('@')) name = text.split('@').pop().split(/[/?#]/)[0];
  } catch { name = ''; }
  return { kind: 'node', label: name ? protocol + ' · ' + name : protocol };
}

function selected_sources() {
  return [...new Set([...items.values()].filter(item => item.selected).map(item => item.text)
    .concat(split_input(input.value)))];
}

function invalidate() {
  by_id('count').textContent = selected_sources().length + ' 个来源';
  tip.textContent = output.value ? '内容已更新，请重新生成链接' : '';
  output.value = '';
  by_id('outputPanel').hidden = true;
  by_id('copyBtn').disabled = true;
}

function visible_rows() {
  return [...history_list.children].filter(row => !row.hidden);
}

function update_count() {
  const selected = [...items.values()].filter(item => item.selected).length;
  by_id('histCount').textContent = items.size ? `已选 ${selected} / ${items.size}` : '';
  const rows = visible_rows();
  const all = rows.length && rows.every(row => row.querySelector('input').checked);
  by_id('histToggle').disabled = !rows.length;
  by_id('histToggle').textContent = (all ? '取消全选' : '全选') + (rows.length < items.size ? '匹配项' : '');
}

function filter_history() {
  const query = by_id('histSearch').value.trim().toLowerCase();
  for (const row of history_list.children) row.hidden = !row.textContent.toLowerCase().includes(query);
  history_list.hidden = !visible_rows().length;
  by_id('histNoResults').hidden = !items.size || !history_list.hidden;
  update_count();
}

function render_history() {
  by_id('histControls').hidden = !items.size;
  by_id('histEmpty').hidden = !!items.size;
  const fragment = document.createDocumentFragment();
  for (const item of [...items.values()].reverse()) {
    const row = document.createElement('li');
    row.className = 'hist-item';
    row.innerHTML = '<label class="hist-choice"><input class="form-check-input" type="checkbox"><span class="hist-kind"></span><span class="hist-label"></span></label><button type="button" class="btn btn-sm hist-remove">×</button>';
    row.querySelector('input').checked = item.selected;
    row.querySelector('.hist-kind').textContent = item.kind === 'sub' ? '订阅' : '节点';
    row.querySelector('.hist-label').textContent = item.label;
    row.querySelector('button').setAttribute('aria-label', '删除 ' + item.label);
    row.item = item;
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

by_id('histSearch').oninput = filter_history;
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
  row.remove();
  change_selection();
  if (items.size) filter_history();
  else render_history();
  ((rows[index + 1] || rows[index - 1])?.querySelector('button') || by_id('historyHeading')).focus();
};
by_id('clearHistory').onclick = () => {
  if (!confirm('清空全部历史记录（包括隐藏项）？此操作不可恢复。')) return;
  items.clear();
  by_id('histSearch').value = '';
  save_history();
  render_history();
  invalidate();
  by_id('historyHeading').focus();
};

function sync_settings() {
  const list = by_id('lm').checked;
  const strict = !list && by_id('webrtc').checked;
  const protected_dns = !list && (by_id('ipv4').checked || strict);
  const dns = by_id('dns');
  if (!dns.disabled) dns.dataset.choice = dns.value;
  dns.disabled = list || protected_dns;
  dns.value = protected_dns ? (by_id('ipv4').checked ? 'normal' : '1') : dns.dataset.choice || '1';
  for (const id of ['rules', 'ovr', 'ipv4', 'webrtc']) by_id(id).disabled = list;
  for (const radio of document.getElementsByName('udp')) radio.disabled = strict;
  by_id('ipHint').textContent = list ? '仅节点列表不控制网站出口。' : '保留 IPv6 节点。使用 TUN 和内置 DNS 时以 IPv4 访问网站，远端自行解析的域名除外。';
  by_id('rtcHint').textContent = list ? '仅完整配置支持此功能。' : '启用 TUN 严格路由，阻断接管的全部 UDP 和常见 STUN/TURN。';
  by_id('warning').hidden = !strict;
  by_id('summary').textContent = [
    list ? '仅节点' : '完整配置',
    protected_dns && '强制完整 DNS',
    by_id('relay').checked ? '中继 · api.v1.mk' : '直接获取'
  ].filter(Boolean).join(' · ');
  invalidate();
}

function subscription_url(sources) {
  const params = new URLSearchParams({ target: 'clash', url: sources.join('|'), emoji: by_id('emoji').value });
  if (by_id('relay').checked) params.set('relay', '1');
  for (const id of ['ipv4', 'webrtc']) {
    if (!by_id(id).disabled) params.set(id, by_id(id).checked ? '1' : '0');
  }
  for (const radio of document.querySelectorAll('input[type=radio]:checked:enabled')) {
    if (radio.value !== '2') params.set(radio.name, radio.value);
  }
  if (by_id('lm').checked) params.set('list', 'true');
  else {
    params.set('rules', by_id('rules').value);
    params.set('dns', by_id('dns').disabled ? '1' : by_id('dns').value);
    if (!by_id('ovr').checked) params.set('ovr', '0');
  }
  return __SUB_URL__ + params.toString();
}

function fail(message) {
  input.focus();
  tip.textContent = message;
  return false;
}

// 先验证整批输入，再修改历史，避免部分失败时丢失草稿或改变组合顺序。
function submit(generate) {
  const fresh = split_input(input.value);
  if (!generate && !fresh.length) return fail('请先粘贴订阅或节点');
  const pending = fresh.map(describe);
  const invalid = pending.indexOf(null);
  if (invalid >= 0) return fail('无法识别第 ' + (invalid + 1) + ' 条输入，请检查链接或 Base64');
  const sources = selected_sources();
  if (!sources.length) return fail('请勾选历史条目或粘贴订阅');
  if (sources.some(text => /^(tuic|wireguard):/.test(text)) && !by_id('relay').checked && generate) {
    return fail('本地暂不支持 TUIC 和 WireGuard 链接，请使用中继或转换为 Clash 订阅');
  }
  if (fresh.length) {
    fresh.forEach((text, i) => items.set(text, { text, ...pending[i], selected: true }));
    for (const [text, item] of items) {
      if (items.size <= 500) break;
      if (!item.selected) items.delete(text);
    }
    if (save_history()) {
      input.value = '';
      persist(draft_key, '');
    }
    by_id('histSearch').value = '';
    render_history();
    history_list.scrollTop = 0;
  }
  invalidate();
  if (!generate) {
    tip.textContent = '已加入当前组合';
    return true;
  }
  output.value = subscription_url(selected_sources());
  by_id('outputPanel').hidden = false;
  by_id('copyBtn').disabled = false;
  tip.textContent = '已生成链接，包含 ' + sources.length + ' 个来源';
  by_id('outputPanel').scrollIntoView({ block: 'nearest' });
  return true;
}

input.oninput = () => {
  persist(draft_key, input.value);
  invalidate();
};
input.onkeydown = event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    submit(true);
  }
};
for (const section of document.querySelectorAll('.network, .settings')) section.onchange = sync_settings;
by_id('histSave').onclick = () => submit(false);
by_id('generateBtn').onclick = () => submit(true);
by_id('importBtn').onclick = () => {
  if (!output.value && !submit(true)) return;
  // Clash Verge 把 url= 后的整段当成地址，不能再追加参数。
  location.href = 'clash://install-config?url=' + encodeURIComponent(output.value);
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

try {
  input.value = localStorage.getItem(draft_key) || '';
  const saved = JSON.parse(localStorage.getItem(history_key) || '[]');
  for (const item of saved) {
    if (typeof item?.text !== 'string') continue;
    const info = describe(item.text);
    if (info) items.set(item.text, { ...info, text: item.text, selected: !!item.selected });
  }
} catch {
  by_id('storageNotice').hidden = false;
}
render_history();
sync_settings();
