import { defineRule, type ESTree } from 'vite-plus/lint/plugins'
import { isMultiLine } from '../lines.ts'

const CALCULATIONS = new Set(['BinaryExpression', 'LogicalExpression', 'ConditionalExpression'])

/** Gives braces and a return to an arrow function with a calculation on more than one line. */
export const longArrowBody = defineRule({
  meta: { type: 'layout', fixable: 'code' },

  create: (context) => {
    function checkArrow(node: ESTree.ArrowFunctionExpression): void {
      const { body } = node

      if (!CALCULATIONS.has(body.type) || !isMultiLine(body)) {
        return
      }

      context.report({
        node: body,
        message: 'Use braces and a return for a calculation on more than one line.',

        fix: (fixer) => {
          const { sourceCode } = context
          const arrow = sourceCode.getTokenBefore(body, { filter: (token) => token.value === '=>' })

          if (!arrow) {
            return null
          }

          const text = sourceCode.text.slice(arrow.range[1], node.range[1]).trim()

          return fixer.replaceTextRange([arrow.range[1], node.range[1]], ` { return (${text}) }`)
        },
      })
    }

    return {
      ArrowFunctionExpression: checkArrow,
    }
  },
})
