/**
 * Host half of the API client bundle.
 * Performs HTTP requests with Node's built-in fetch. No third-party deps.
 */
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { homedir } from 'node:os'

export const name = 'dsh-tree-new-bee-api-client'
export const inject = ['connection', 'tools']

const API = '/api/dsh-tree-new-bee-api-client'
const DEFAULT_TIMEOUT = 20000
const MAX_TIMEOUT = 120000
const MAX_BODY = 4 * 1024 * 1024

class ApiError extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}
function json(value, status = 200) {
  return Response.json(value, { status, headers: { 'cache-control': 'no-store' } })
}
function failure(error, fallback) {
  const message = error instanceof ApiError ? error.message : fallback
  const status = error instanceof ApiError ? error.status : 500
  return json({ error: message }, status)
}
function route(path, methods, fetch) {
  return { path: `${API}/${path}`, methods, requestBody: 'buffered', fetch }
}
async function readBody(request) {
  try { return JSON.parse((await request.text()) || '{}') }
  catch (_) { throw new ApiError('请求内容不是合法的 JSON。') }
}


// --- Host store: collection tree + environments live in a Host JSON file so
// agent tools and commands can find saved requests and variables. ---
function storePath() {
  return join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'storages', 'dsh-tree-new-bee-api-client.json')
}
let loadPromise = null
async function loadStore() {
  if (loadPromise) { await loadPromise; loadPromise = null }
  const p = storePath()
  if (!existsSync(p)) return { collection: [], environments: [], activeEnvId: '' }
  try {
    const d = JSON.parse(await readFile(p, 'utf8'))
    return {
      collection: Array.isArray(d.collection) ? d.collection : [],
      environments: Array.isArray(d.environments) ? d.environments : [],
      activeEnvId: typeof d.activeEnvId === 'string' ? d.activeEnvId : '',
    }
  } catch (_) { return { collection: [], environments: [], activeEnvId: '' } }
}
async function saveStore(collection, environments, activeEnvId) {
  const p = storePath()
  await mkdir(dirname(p), { recursive: true })
  const tmp = p + '.tmp-' + process.pid
  await writeFile(tmp, JSON.stringify({ version: 1, collection, environments, activeEnvId }, null, 2), 'utf8')
  await rename(tmp, p)
}
async function migrateLegacy() {
  const p = storePath()
  if (existsSync(p)) return
  try {
    const profileDir = process.env.DSH_PROFILE_DIR || join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'profiles', process.env.DSH_PROFILE || 'desktop')
    const file = join(profileDir, 'desktop-storage.json')
    if (!existsSync(file)) return
    const st = JSON.parse(await readFile(file, 'utf8'))
    const parse = (k) => { const v = st[k]; if (!v) return null; return typeof v === 'string' ? JSON.parse(v) : v }
    const collection = parse('dsh-tree-new-bee-api-client.collection.v1')
    const environments = parse('dsh-tree-new-bee-api-client.environments.v1')
    const activeRaw = st['dsh-tree-new-bee-api-client.activeEnv.v1']
    if (collection || environments) {
      await saveStore(collection || [], environments || [], typeof activeRaw === 'string' ? activeRaw : '')
    }
  } catch (_) {}
}

// Find a saved request by exact name/id or keyword in the collection tree.
function findRequest(nodes, key) {
  const q = String(key || '').toLowerCase()
  for (const n of nodes || []) {
    if (n.type === 'request' && (n.id === key || (n.name || '').toLowerCase() === q)) return n
    if (n.type === 'folder') {
      const found = findRequest(n.children || [], key)
      if (found) return found
    }
  }
  // fuzzy fallback
  for (const n of nodes || []) {
    if (n.type === 'request' && (n.name || '').toLowerCase().includes(q)) return n
    if (n.type === 'folder') {
      const found = findRequestFuzzy(n.children || [], q)
      if (found) return found
    }
  }
  return null
}
function findRequestFuzzy(nodes, q) {
  for (const n of nodes || []) {
    if (n.type === 'request' && (n.name || '').toLowerCase().includes(q)) return n
    if (n.type === 'folder') { const f = findRequestFuzzy(n.children || [], q); if (f) return f }
  }
  return null
}
function envVariables(store, envArg) {
  let env = null
  const key = String(envArg || '').trim()
  if (key) env = store.environments.find((e) => e.id === key || (e.name || '').toLowerCase() === key.toLowerCase())
    || store.environments.find((e) => (e.name || '').toLowerCase().includes(key.toLowerCase()))
  else env = store.environments.find((e) => e.id === store.activeEnvId)
  const vars = {}
  for (const v of (env && env.variables) || []) if (v && v.key && String(v.key).trim()) vars[String(v.key).trim()] = v.value || ''
  return { env, vars }
}
function substitute(text, vars) {
  return String(text == null ? '' : text).replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => (k in vars ? vars[k] : m))
}

// Shared HTTP request executor (used by /api route and agent tools).
async function doRequest(opts) {
  const started = Date.now()
  const method = String(opts.method || 'GET').toUpperCase()
  const url = substitute(String(opts.url || '').trim(), opts.vars || {})
  if (!url) throw new ApiError('请输入请求地址。')
  if (!/^https?:\/\//i.test(url)) throw new ApiError('地址必须以 http:// 或 https:// 开头。')
  const timeout = Math.min(MAX_TIMEOUT, Math.max(1000, Number(opts.timeout) || DEFAULT_TIMEOUT))
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  const headers = {}
  const rawHeaders = opts.headers && typeof opts.headers === 'object' ? opts.headers : {}
  for (const [k, v] of Object.entries(rawHeaders)) {
    if (k && v !== undefined && v !== null && String(v).trim()) headers[substitute(String(k), opts.vars || {})] = substitute(String(v), opts.vars || {})
  }
  const init = { method, headers, signal: controller.signal, redirect: 'follow' }
  if (!['GET', 'HEAD'].includes(method)) {
    if (opts.bodyBase64 && typeof opts.bodyBase64 === 'string') {
      const comma = opts.bodyBase64.indexOf(',')
      const raw = comma >= 0 ? opts.bodyBase64.slice(comma + 1) : opts.bodyBase64
      init.body = Buffer.from(raw, 'base64')
    } else if (opts.body && String(opts.body).length) {
      init.body = substitute(String(opts.body), opts.vars || {})
    }
  }
  let res
  try { res = await fetch(url, init) }
  finally { clearTimeout(timer) }
  const text = await res.text()
  const truncated = text.length > MAX_BODY
  const responseHeaders = {}
  try { res.headers.forEach((v, k) => { responseHeaders[k] = v }) } catch (_) {}
  return { ok: res.ok, status: res.status, statusText: res.statusText || '', headers: responseHeaders, body: truncated ? text.slice(0, MAX_BODY) : text, truncated, timeMs: Date.now() - started, size: text.length, url: res.url || url }
}
function fmtResponse(r) {
  const head = `HTTP ${r.status} ${r.statusText} | ${r.timeMs}ms | ${r.size} bytes${r.truncated ? ' (truncated)' : ''}\nURL: ${r.url}`
  const body = r.body && r.body.length ? '\n--- body ---\n' + r.body.slice(0, 4000) : '\n(empty body)'
  return head + body
}

export function apply(ctx) {
  loadPromise = migrateLegacy()
  ctx.effect(() => {
    const disposers = []
    const register = (entry) => {
      try {
        const dispose = ctx.connection.fetch.register(entry)
        if (typeof dispose === 'function') disposers.push(dispose)
      } catch (error) {
        console.warn(`[dsh-tree-new-bee-api-client] route ${entry.path} rejected: ${(error && error.message) || error}`)
      }
    }

    // Saved data (collection + environments) on Host; history/custom headers stay in Client.
    register(route('data', ['POST'], async (request) => {
      try {
        const body = await readBody(request)
        if (Array.isArray(body.collection) || Array.isArray(body.environments)) {
          const cur = await loadStore()
          await saveStore(
            Array.isArray(body.collection) ? body.collection : cur.collection,
            Array.isArray(body.environments) ? body.environments : cur.environments,
            typeof body.activeEnvId === 'string' ? body.activeEnvId : cur.activeEnvId,
          )
          return json({ ok: true })
        }
        return json(await loadStore())
      } catch (error) { return failure(error, '数据读写失败。') }
    }))
    register(route('activeEnv', ['POST'], async (request) => {
      try {
        const body = await readBody(request)
        const cur = await loadStore()
        const activeEnvId = typeof body.activeEnvId === 'string' ? body.activeEnvId : ''
        await saveStore(cur.collection, cur.environments, activeEnvId)
        return json({ ok: true, activeEnvId })
      } catch (error) { return failure(error, '切换环境失败。') }
    }))

    register(route('request', ['POST'], async (request) => {
      try {
        const body = await readBody(request)
        return json(await doRequest(body))
      } catch (error) {
        let message = error && error.message ? error.message : String(error)
        if (/abort/i.test(message)) message = '请求超时。'
        return json({ error: message }, 502)
      }
    }))

    // --- Agent tools (all HTTP methods allowed; params are explicit) ------
    if (ctx.tools) {
      const output = { schema: { type: 'string' }, render: (_a, v) => [{ type: 'text', text: v }] }
      const regTool = (name, description, parameters, execute) => {
        try { const d = ctx.tools.register({ name, description, parameters, output, execute }); if (typeof d === 'function') disposers.push(d) }
        catch (e) { console.warn(`[dsh-tree-new-bee-api-client] tool ${name} rejected: ${(e && e.message) || e}`) }
      }
      regTool('tree_new_bee_request', 'Send an HTTP request (any method). Only http:// and https:// URLs. Returns status, headers and body.', {
          method: { type: 'string', description: 'HTTP method, e.g. GET/POST/PUT/DELETE. Default GET.' },
          url: { type: 'string', required: true, description: 'Absolute http:// or https:// URL.' },
          headers: { type: 'object', description: 'Request headers as key-value pairs.' },
          body: { type: 'string', description: 'Request body (ignored for GET/HEAD).' },
          timeout: { type: 'number', description: 'Timeout in seconds (default 20, max 120).' },
        },
        async (args) => { try { return fmtResponse(await doRequest(args)) } catch (e) { return 'Request failed: ' + e.message } })
      regTool('tree_new_bee_send_saved', 'Send a saved request from the collection by name or id, applying an optional environment for {{variable}} substitution.', {
          name: { type: 'string', required: true, description: 'Saved request name or id.' },
          environment: { type: 'string', description: 'Environment name/id to apply; omit to use the active environment.' },
        },
        async (args) => {
          try {
            const store = await loadStore()
            const req = findRequest(store.collection, args.name)
            if (!req) return `Saved request not found: ${args.name}`
            const { vars, env } = envVariables(store, args.environment)
            const opts = { method: req.method, url: req.url, headers: req.headers, body: req.body, timeout: req.timeout }
            const r = await doRequest(opts)
            return fmtResponse(r) + `
(saved: ${req.name}${env ? ' | env: ' + env.name : ''})`
          } catch (e) { return 'Request failed: ' + e.message }
        })
      regTool('tree_new_bee_list_requests', 'List saved requests in the collection tree (name, method, url).', {},
        async () => {
          const store = await loadStore()
          const out = []
          const walk = (nodes, prefix) => { for (const n of nodes || []) { if (n.type === 'folder') walk(n.children || [], prefix + (n.name || '') + '/'); else out.push(`${prefix}${n.name || '(unnamed)'} [${n.method || 'GET'}] ${n.url || ''}`) } }
          walk(store.collection, '')
          return out.length ? `${out.length} saved request(s):\n` + out.join('\n') : 'No saved requests.'
        })
      regTool('tree_new_bee_list_envs', 'List environments and their variables.', {},
        async () => {
          const store = await loadStore()
          if (!store.environments.length) return 'No environments.'
          return store.environments.map((e) => {
            const vars = (e.variables || []).map((v) => `${v.key}=${v.value || ''}`).join(', ')
            return `${e.id === store.activeEnvId ? '* ' : '  '}${e.name || '(unnamed)'}: ${vars || '(no variables)'}`
          }).join('\n')
        })
    }

    return () => {
      for (const dispose of disposers) {
        try {
          const result = dispose()
          if (result && typeof result.then === 'function') result.catch(() => {})
        } catch (_) {}
      }
    }
  }, 'dsh-tree-new-bee-api-client: routes')

  // Slash command: /tree request <method> <url> [body]
  ctx.inject(['commands'], (cmdCtx) => {
    const d = cmdCtx.commands.register({
      name: 'tree',
      description: 'HTTP requests: /tree request <method> <url> [body] — send a request using the active environment for {{variables}}',
      input: { hint: '[request <method> <url> [body]]', syntax: 'request <method> <url> [body]' },
      async handler(invocation) {
        const raw = String(invocation.rawInput || '').trim()
        const parts = raw.split(/\s+/).filter(Boolean)
        const op = (parts.shift() || '').toLowerCase()
        if (op !== 'request') return { kind: 'error', text: '用法：/tree request <method> <url> [body]' }
        const method = (parts.shift() || 'GET').toUpperCase()
        const url = parts.shift()
        if (!url) return { kind: 'error', text: '用法：/tree request <method> <url> [body]' }
        const body = parts.join(' ')
        try {
          const store = await loadStore()
          const { vars } = envVariables(store, '')
          const r = await doRequest({ method, url, body, vars })
          return { kind: 'success', text: fmtResponse(r) }
        } catch (e) { return { kind: 'error', text: '请求失败：' + e.message } }
      },
    })
    return () => { try { d?.() } catch (_) {} }
  })
}
