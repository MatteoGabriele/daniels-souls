import { definePlugin } from 'vite-plus/lint/plugins'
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

export default definePlugin({
  meta: { name: 'readable' },
  rules: {
    'blank-lines': blankLines,
    'blank-lines-in-objects': blankLinesInObjects,
    'crowded-line': crowdedLine,
    'dense-expression': denseExpression,
    'long-arrow-body': longArrowBody,
    'named-condition': namedCondition,
    'named-list': namedList,
    'nested-condition': nestedCondition,
    'one-variable-per-line': oneVariablePerLine,
    'plain-loop': plainLoop,
    'plain-return': plainReturn,
    'simple-ternary': simpleTernary,
  },
})
