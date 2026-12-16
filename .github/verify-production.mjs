import {appendFileSync, readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'

const site = 'https://rig-sim.j-bd5.workers.dev/'
const expected = 'v' + JSON.parse(readFileSync('package.json', 'utf8')).version
const deadline = Date.now() + 180_000
let observed, result

while (true) {
  try {
    const response = await fetch(site + '?verify=' + Date.now(), {
      headers: {'Cache-Control': 'no-cache'},
      signal: AbortSignal.timeout(10_000)
    })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    const html = await response.text()
    observed = html.match(/<span\s+id=["']version["']>\s*(v\d+\.\d+\.\d+)\s*<\/span>/i)?.[1]
    result = observed ? 'Served ' + observed : 'Version badge missing'
  } catch (error) {
    result = error.message
  }

  console.log(`Expected ${expected}. ${result}.`)
  if (observed === expected || Date.now() >= deadline) break
  await delay(Math.min(15_000, deadline - Date.now()))
}

const matched = observed === expected
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    matched ? '## Production version verified' : '## Production version unconfirmed',
    '',
    `[Open RigSim](${site}) · Expected **${expected}** · ${result}`,
    '',
    'This check compares the public version badge with package.json. It does not deploy code or verify a specific commit hash.'
  ].join('\n'))
}
if (!matched) {
  console.error(`::error::Could not confirm ${expected} on ${site} within three minutes. ${result}.`)
  process.exitCode = 1
}
