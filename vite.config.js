import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const SCAN_SCRIPTS = {
  catalog: 'scan',
  discover: 'scan:discover',
  import: 'scan:import',
}

function myarkScraperPlugin() {
  let activeChild = null
  const state = {
    running: false,
    mode: null,
    startedAt: null,
    finishedAt: null,
    exitCode: null,
    logs: [],
  }

  const pushLog = (chunk) => {
    const lines = String(chunk)
      .split(/\r?\n/)
      .filter((l) => l.length > 0)
    if (lines.length === 0) return
    state.logs = [...state.logs, ...lines].slice(-400)
  }

  return {
    name: 'myark-scraper-dev-api',
    configureServer(server) {
      server.middlewares.use('/__admin/scan-status', (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.end()
          return
        }
        let latestReport = null
        try {
          const reportPath = path.resolve(process.cwd(), 'src/data/scan-report.json')
          if (fs.existsSync(reportPath)) {
            latestReport = JSON.parse(fs.readFileSync(reportPath, 'utf-8'))?.latest || null
          }
        } catch {
          /* ignore read errors */
        }
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ...state, latestReport }))
      })

      server.middlewares.use('/__admin/stop-scan', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        if (activeChild) {
          activeChild.kill()
          activeChild = null
          state.running = false
          state.finishedAt = new Date().toISOString()
          pushLog('[STOPPED] Scan cancelled from Admin Panel.')
        }
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ stopped: true }))
      })

      server.middlewares.use('/__admin/run-scan', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          let mode = 'catalog'
          try {
            const parsed = JSON.parse(body || '{}')
            if (parsed.mode && SCAN_SCRIPTS[parsed.mode]) {
              mode = parsed.mode
            }
          } catch {
            /* default to catalog */
          }

          if (state.running) {
            res.statusCode = 409
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'A scan is already running.' }))
            return
          }

          const npmScript = SCAN_SCRIPTS[mode]
          const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm'
          state.running = true
          state.mode = mode
          state.startedAt = new Date().toISOString()
          state.finishedAt = null
          state.exitCode = null
          state.logs = [`[${state.startedAt}] Starting npm run ${npmScript}...`]

          activeChild = spawn(npmCmd, ['run', npmScript], {
            cwd: process.cwd(),
            shell: process.platform === 'win32',
          })

          activeChild.stdout.on('data', pushLog)
          activeChild.stderr.on('data', pushLog)
          activeChild.on('close', (code) => {
            state.running = false
            state.exitCode = code
            state.finishedAt = new Date().toISOString()
            pushLog(`[${state.finishedAt}] Process exited with code ${code}`)
            activeChild = null
          })
          activeChild.on('error', (err) => {
            state.running = false
            state.exitCode = 1
            state.finishedAt = new Date().toISOString()
            pushLog(`[ERROR] ${err.message}`)
            activeChild = null
          })

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ started: true, mode, script: npmScript }))
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    myarkScraperPlugin(),
  ],
})
