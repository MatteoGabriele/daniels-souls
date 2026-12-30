import { RuleTester } from 'vite-plus/lint/plugins-dev'
import { describe, it } from 'vite-plus/test'
import { blankLines } from './rules/blankLines.ts'
import { blankLinesInObjects } from './rules/blankLinesInObjects.ts'
import { crowdedLine } from './rules/crowdedLine.ts'
import { denseExpression } from './rules/denseExpression.ts'
import { longArrowBody } from './rules/longArrowBody.ts'
import { namedCondition } from './rules/namedCondition.ts'
import { namedList } from './rules/namedList.ts'
import { nestedCondition } from './rules/nestedCondition.ts'
import { oneVariablePerLine } from './rules/oneVariablePerLine.ts'
import { plainLoop } from './rules/plainLoop.ts'
import { plainReturn } from './rules/plainReturn.ts'
import { simpleTernary } from './rules/simpleTernary.ts'

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: 'ts' } } })
const errors = 1

tester.run('blank-lines', blankLines, {
  valid: ['const a = 1\nconst b = 2\n\nrun(a, b)', "import a from 'a'\nimport b from 'b'"],
  invalid: [
    { code: 'const a = 1\nrun(a)', output: 'const a = 1\n\nrun(a)', errors },
    {
      code: 'const a = 1 // one\nrun(a)',
      output: 'const a = 1 // one\n\nrun(a)',
      errors,
    },
    {
      code: 'const a = 1\n// Runs.\nrun(a)',
      output: 'const a = 1\n\n// Runs.\nrun(a)',
      errors,
    },
    {
      code: 'run()\nconst a = 1\n;[a].forEach(run)',
      output: 'run()\n\nconst a = 1\n\n;[a].forEach(run)',
      errors: 2,
    },
    {
      code: 'function f() {\n  run()\n  return 1\n}',
      output: 'function f() {\n  run()\n\n  return 1\n}',
      errors,
    },
  ],
})

tester.run('blank-lines-in-objects', blankLinesInObjects, {
  valid: ['const a = { b: () => 1,\nc: () => 2 }'],
  invalid: [
    {
      code: 'const a = {\n  b: () => {\n    run()\n  },\n  c: 1,\n}',
      output: 'const a = {\n  b: () => {\n    run()\n  },\n\n  c: 1,\n}',
      errors,
    },
  ],
})

tester.run('dense-expression', denseExpression, {
  valid: [
    'const a = b + c * d',
    'run(a + b + c + d, e + f + g + h)',
    'const a = b > 1 && c > 1 && d > 1 && e > 1 && f > 1',
  ],
  invalid: [{ code: 'const a = b + c * d - e / f + g * h - i / j', errors }],
})

tester.run('long-arrow-body', longArrowBody, {
  valid: ['const f = (a) => a + 1'],
  invalid: [
    {
      code: 'const f = (a) =>\n  a +\n  1',
      output: 'const f = (a) => { return (a +\n  1) }',
      errors,
    },
  ],
})

tester.run('one-variable-per-line', oneVariablePerLine, {
  valid: ['const [a, b] = pair'],
  invalid: [
    { code: 'const [a, b] = [1, 2]', output: 'const a = 1\nconst b = 2', errors },
    { code: 'const [a, b] = [...pair]', output: null, errors },
  ],
})

tester.run('nested-condition', nestedCondition, {
  valid: ['const a = b ? 1 : 2'],
  invalid: [
    {
      code: 'function f() { return a ? 1 : b ? 2 : 3 }',
      output: 'function f() { if (a) {\nreturn 1\n}\n\nif (b) {\nreturn 2\n}\n\nreturn 3 }',
      errors,
    },
    {
      code: 'const f = () => (a ? 1 : b ? 2 : 3)',
      output: 'const f = () => {\nif (a) {\nreturn 1\n}\n\nif (b) {\nreturn 2\n}\n\nreturn 3\n}',
      errors,
    },
    { code: 'const c = a ? 1 : b ? 2 : 3', output: null, errors },
  ],
})

tester.run('simple-ternary', simpleTernary, {
  valid: ['const color = isHot ? red : blue', 'const f = () => (step > 2 ? step + 1 : 0)'],
  invalid: [
    { code: 'draw(isHot ? red : blue)', errors },
    { code: 'const x = left + (isWide ? 2 : 1)', errors },
    { code: 'const color = isHot && isNear ? red : blue', errors },
    { code: 'const x = a > 1 ? b + c : d * e', errors },
    { code: 'const color = isHot\n  ? red\n  : blue', errors },
  ],
})

tester.run('named-list', namedList, {
  valid: ['const posts = [2, 9]\nposts.map(draw)', '[...posts].map(draw)'],
  invalid: [
    { code: '[x, y].every(isWhole)', errors },
    { code: 'for (const x of [2, 9]) { draw(x) }', errors },
  ],
})

tester.run('named-condition', namedCondition, {
  valid: [
    'if (isNear(door)) { open() }',
    'const isBusy = jobs.some(isOpen)\nif (isBusy) { wait() }',
  ],
  invalid: [
    { code: 'if (jobs.some(isOpen)) { wait() }', errors },
    { code: 'if (jobs.find((job) => job.isOpen)) { wait() }', errors },
  ],
})

tester.run('plain-loop', plainLoop, {
  valid: ['for (let i = first; i < last; i++) { draw(i) }'],
  invalid: [{ code: 'for (let i = Math.max(0, a); i < b; i++) { draw(i) }', errors }],
})

tester.run('plain-return', plainReturn, {
  valid: [
    'function f() { return { stop } }',
    'function f() { return posts.map((post) => post.x) }',
    'function f() { return { get width() {\nreturn width\n} } }',
  ],
  invalid: [
    { code: 'function f() { return { stop: () => clear(timer) } }', errors },
    { code: 'const f = () => ({ stop: () => clear(timer) })', errors },
    { code: 'function f() { return () => clear(timer) }', errors },
    { code: 'function f() { return posts.map((post) => {\nreturn post.x\n}) }', errors },
  ],
})

tester.run('crowded-line', crowdedLine, {
  valid: ['const far = Math.max(a + b, c + d)'],
  invalid: [
    { code: 'const far = Math.max(...boxes.map(([a, b]) => Math.hypot(...a, b) + b)) + 1', errors },
  ],
})
