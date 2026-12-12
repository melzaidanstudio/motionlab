// Which brain "Asisten MotionLab" uses. Always Claude Code with the app's own folder (data/claude-app), never this
// laptop's own Claude login, memory, plugins or connectors. Four ways to connect it:
//   login   — "Masuk dengan akun Claude": OAuth login stored inside data/claude-app
//   kunci   — a Claude key: subscription token from `claude setup-token` (sk-ant-oat…) or API key (sk-ant-api…)
//   9router — a local 9router (default http://localhost:20128) + its secret key
//   server  — any other Anthropic-compatible server + its secret key + (optional) the model the team uses there
// Non-secret choices live in data/settings.json (asisten.*); keys live in data/rahasia.json.
import fs from 'node:fs';
import path from 'node:path';
import { DIRS, readSettings, saveSettings, readSecrets, saveSecret } from './config.js';

export const MODES = ['login', 'kunci', '9router', 'server'];
export const KUNCI_RE = /^sk-ant-(oat|api)\d{2}-[\w-]{20,400}$/;
export const DEFAULT_9ROUTER = 'http://localhost:20128';
const SECRET = { kunci: 'ASISTEN_KUNCI', '9router': 'ASISTEN_KEY_9ROUTER', server: 'ASISTEN_KEY_SERVER' };

export const jenisKunci = k => (/^sk-ant-oat/.test(k || '') ? 'langganan' : /^sk-ant-api/.test(k || '') ? 'api' : '');
export const loginFile = () => path.join(DIRS.claude, '.credentials.json');

/** A model name the way servers write them (claude-sonnet-4-5, openai/gpt-5, glm-4.6:cloud…); '' = server's own default. */
export const MODEL_RE = /^[\w.:\/@+-]{1,120}$/;

/** The chosen connection: { mode, base, key, model }. */
export function aiConfig() {
  const st = readSettings().asisten || {};
  const s = readSecrets();
  const mode = MODES.includes(st.mode) ? st.mode : (s.ASISTEN_KUNCI ? 'kunci' : '');
  const base = mode === '9router' ? (st.base9router || DEFAULT_9ROUTER) : mode === 'server' ? (st.baseServer || '') : '';
  const model = mode === 'server' && MODEL_RE.test(st.modelServer || '') ? st.modelServer : '';
  return { mode, base, key: SECRET[mode] ? String(s[SECRET[mode]] || '').trim() : '', model };
}

/** Ready to work? (login: the app's own credentials exist) */
export function aiSiap(c = aiConfig()) {
  if (c.mode === 'login') return fs.existsSync(loginFile()) || Boolean(readSettings().asisten?.loginOk);
  if (c.mode === 'kunci') return KUNCI_RE.test(c.key);
  if (c.mode === '9router') return Boolean(c.base);
  if (c.mode === 'server') return Boolean(c.base && c.key);
  return false;
}

/** Store a connection (after it was tested). */
export function simpanAsisten({ mode, base, key, model }) {
  const cur = readSettings().asisten || {};
  const next = { ...cur, mode };
  if (mode === '9router') next.base9router = base || DEFAULT_9ROUTER;
  if (mode === 'server') { next.baseServer = base; next.modelServer = model || ''; }
  saveSettings({ asisten: next });
  if (SECRET[mode] && key !== undefined) saveSecret(SECRET[mode], key);
}
export function setLoginOk(ok) { saveSettings({ asisten: { ...(readSettings().asisten || {}), loginOk: Boolean(ok) } }); }
export function putusAsisten() {
  for (const k of Object.values(SECRET)) saveSecret(k, '');
  saveSettings({ asisten: { mode: '' } });
}

/** A server address the way Claude Code wants it: no trailing slash, no trailing /v1. */
export function rapikanBase(u) {
  const s = String(u || '').trim().replace(/\/+$/, '').replace(/\/v1$/i, '');
  try { const x = new URL(s); if (!/^https?:$/.test(x.protocol)) return ''; return s; } catch { return ''; }
}

const STRIP = ['CLAUDE_CODE_SUBAGENT_MODEL', 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'ANTHROPIC_MODEL', 'ANTHROPIC_SMALL_FAST_MODEL',
  'ANTHROPIC_DEFAULT_HAIKU_MODEL', 'ANTHROPIC_DEFAULT_SONNET_MODEL', 'ANTHROPIC_DEFAULT_OPUS_MODEL',
  'CLAUDE_CODE_OAUTH_TOKEN', 'CLAUDECODE', 'CLAUDE_CODE_ENTRYPOINT'];
/** Environment for a Claude Code process with connection `c`. */
/** Every Claude Code run of the app also gets this: no MCP servers except none. */
export const NO_MCP = ['--strict-mcp-config'];
export function envFor(c, extra = {}) {
  const env = { ...process.env, ...extra, CLAUDE_CONFIG_DIR: DIRS.claude };
  for (const v of STRIP) delete env[v];
  env.ENABLE_CLAUDEAI_MCP_SERVERS = 'false';   // the Claude account's own connectors (Drive, Gmail…) never come along
  if (c.mode === 'kunci') { if (jenisKunci(c.key) === 'langganan') env.CLAUDE_CODE_OAUTH_TOKEN = c.key; else env.ANTHROPIC_API_KEY = c.key; }
  if (c.mode === '9router' || c.mode === 'server') {
    env.ANTHROPIC_BASE_URL = rapikanBase(c.base);
    env.ANTHROPIC_AUTH_TOKEN = c.key || 'tanpa-kunci';     // 9router may run without a key
    env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = '1';
  }
  // the owner's chosen model on another server: every agent uses it, whatever model name the agent asks for
  // (the team's agents and runTeam ask for "sonnet"/"opus"/"haiku"; those names mean this model there)
  if (c.mode === 'server' && c.model) {
    for (const v of ['ANTHROPIC_MODEL', 'ANTHROPIC_DEFAULT_OPUS_MODEL', 'ANTHROPIC_DEFAULT_SONNET_MODEL', 'ANTHROPIC_DEFAULT_HAIKU_MODEL',
      'ANTHROPIC_SMALL_FAST_MODEL', 'CLAUDE_CODE_SUBAGENT_MODEL']) env[v] = c.model;
  }
  return env;
}
fs.mkdirSync(DIRS.claude, { recursive: true });
