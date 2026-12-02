#!/usr/bin/env node
/**
 * Publishes dist-pages/ to the gh-pages branch (force push — the branch is a
 * disposable build artifact). Run scripts/build-pages.mjs first, or use:
 *   npm run deploy:pages
 */
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'dist-pages')

if (!existsSync(path.join(OUT, 'index.html'))) {
  console.error('dist-pages/ not built — run `npm run build:pages` first.')
  process.exit(1)
}

let remote = execSync('git remote get-url origin', { cwd: ROOT, encoding: 'utf8' }).trim()
// Embed the GitHub token in the remote URL so the force-push to gh-pages is
// authenticated. GitHub strips credentials from the URL after reading them.
const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN ?? ''
console.error(`DEBUG: GITHUB_TOKEN=${token ? 'SET(' + token.length + 'chars)' : 'UNSET'}`)
console.error(`DEBUG: remote before=${remote}`)
console.error(
  `DEBUG: env keys containing TOKEN=${
    Object.keys(process.env)
      .filter((k) => /TOKEN/i.test(k))
      .join(',') || 'none'
  }`,
)
if (token && remote.startsWith('https://github.com/')) {
  remote = remote.replace('https://github.com/', `https://x-access-token:${token}@github.com/`)
}
console.error(`DEBUG: remote after=${remote.replace(/:[^@]+@/, ':***@')}`)
const sh = (cmd) => execSync(cmd, { cwd: OUT, stdio: 'inherit' })

sh('git init -b gh-pages')
try {
  sh(`git remote add origin ${remote}`)
} catch {
  sh(`git remote set-url origin ${remote}`)
}
sh('git add -A')
try {
  sh('git commit -m "publish: static GitHub Pages edition"')
} catch {
  console.log('nothing new to publish')
}
sh('git push -f origin gh-pages')
console.log('pushed gh-pages.')
