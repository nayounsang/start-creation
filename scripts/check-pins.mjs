// Dependabot이 보지 못하는 예제의 고정 버전을 확인하고, 뒤처진 항목을 마크다운으로 출력한다.
// 실행: node scripts/check-pins.mjs (gh 로그인 또는 GH_TOKEN 필요)
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { posix } from "node:path"

const cache = new Map()
const once = (key, load) => cache.get(key) ?? cache.set(key, load()).get(key)
const read = (path) => readFileSync(path, "utf8")

const github = (path) =>
  once(path, () =>
    JSON.parse(
      execFileSync("gh", ["api", path], {
        encoding: "utf8",
        maxBuffer: 1 << 25,
        stdio: ["ignore", "pipe", "pipe"],
      })
    )
  )
const get = (url) =>
  once(url, async () => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${response.status} ${url}`)
    return response.json()
  })
const npmLatest = async (name) =>
  (await get(`https://registry.npmjs.org/${name}/latest`)).version
const newestTag = (repo) =>
  github(`repos/${repo}/tags?per_page=100`)
    .map((tag) => tag.name)
    .filter((name) => /^v\d+\.\d+\.\d+$/.test(name))
    .sort((a, b) => b.localeCompare(a, "en", { numeric: true }))[0]
// 폴더의 git tree sha. 원본에서 스킬 내용이 바뀌었는지 비교하는 데 쓴다.
const treeSha = (repo, dir, ref) =>
  github(`repos/${repo}/contents/${posix.dirname(dir)}?ref=${ref}`).find(
    (entry) => entry.name === posix.basename(dir)
  )?.sha

const outdated = new Map()
const report = (message, example) =>
  outdated.set(message, (outdated.get(message) ?? new Set()).add(example))

for (const example of readdirSync("examples").sort()) {
  const root = `examples/${example}`
  if (!existsSync(`${root}/package.json`)) continue
  const pkg = JSON.parse(read(`${root}/package.json`))

  const node = read(`${root}/.nvmrc`).trim()
  const releases = await get("https://nodejs.org/dist/index.json")
  const latestNode = releases
    .find((release) => release.version.startsWith(`v${node.split(".")[0]}.`))
    .version.slice(1)
  if (latestNode !== node) report(`Node ${node} → ${latestNode}`, example)

  const pnpm = pkg.packageManager.split("@")[1]
  const latestPnpm = await npmLatest("pnpm")
  if (latestPnpm !== pnpm) report(`pnpm ${pnpm} → ${latestPnpm}`, example)

  if (existsSync(`${root}/.mcp.json`)) {
    const codex = read(`${root}/.codex/config.toml`)
    const { mcpServers } = JSON.parse(read(`${root}/.mcp.json`))
    for (const arg of Object.values(mcpServers).flatMap((s) => s.args)) {
      const [, name, pinned] = arg.match(/^(@?[^@]+)@(\d.*)$/) ?? []
      if (!name) continue
      const latest = await npmLatest(name)
      if (latest !== pinned)
        report(`MCP ${name} ${pinned} → ${latest}`, example)
      if (!codex.includes(`"${arg}"`))
        report(`MCP ${name}: .mcp.json과 .codex/config.toml이 다름`, example)
    }
  }

  const { skills } = JSON.parse(read(`${root}/skills-lock.json`))
  for (const [name, skill] of Object.entries(skills)) {
    // 태그로 고정한 Next.js 공식 스킬은 설치한 next와 같은 버전이어야 한다.
    if (skill.ref) {
      const expected = `v${pkg.dependencies.next}`
      if (skill.ref !== expected)
        report(`스킬 ${name}: ${skill.ref} → ${expected}`, example)
      continue
    }
    const dir = posix.dirname(skill.skillPath)
    try {
      if (
        treeSha(skill.source, dir, skill.commit) !==
        treeSha(skill.source, dir, "HEAD")
      )
        report(`스킬 ${name}: ${skill.source}의 원본이 바뀜`, example)
    } catch (error) {
      if (!String(error.stderr).includes("HTTP 404")) throw error
      report(`스킬 ${name}: ${skill.source}에서 위치를 찾을 수 없음`, example)
    }
  }

  const workflows = `${root}/.github/workflows`
  if (!existsSync(workflows)) continue
  for (const file of readdirSync(workflows)) {
    const text = read(`${workflows}/${file}`)
    for (const [, repo, pinned] of text.matchAll(
      /uses:\s*([\w.-]+\/[\w.-]+)\S*@[0-9a-f]{40}\s*#\s*(v[\d.]+)/g
    )) {
      const latest = newestTag(repo)
      if (latest && latest !== pinned)
        report(`Action ${repo} ${pinned} → ${latest}`, example)
    }
    const [, leaks] =
      text.match(/betterleaks\/releases\/download\/(v[\d.]+)/) ?? []
    if (leaks) {
      const { tag_name: latest } = github(
        "repos/betterleaks/betterleaks/releases/latest"
      )
      if (latest !== leaks) report(`Betterleaks ${leaks} → ${latest}`, example)
    }
  }
}

if (outdated.size) {
  console.log("Dependabot이 올려 주지 않는 고정 버전이에요.\n")
  for (const [message, examples] of outdated)
    console.log(`- [ ] ${message} (${[...examples].join(", ")})`)
}
