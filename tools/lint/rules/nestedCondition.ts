import { defineRule, type Context, type ESTree } from 'vite-plus/lint/plugins'

type Conditional = ESTree.ConditionalExpression

function isInsideCondition(node: Conditional): boolean {
  const { parent } = node

  return parent.type === 'ConditionalExpression' && parent.test !== node
}

function hasNestedCondition({ consequent, alternate }: Conditional): boolean {
  const branches = [consequent, alternate]

  return branches.some((part) => part.type === 'ConditionalExpression')
}

/** Writes each condition as an `if` with a return. */
function toReturns(context: Context, node: Conditional): string {
  const textOf = (part: ESTree.Node): string => context.sourceCode.getText(part)
  const steps: string[] = []
  let rest: ESTree.Expression = node

  while (rest.type === 'ConditionalExpression') {
    steps.push(`if (${textOf(rest.test)}) {\nreturn ${textOf(rest.consequent)}\n}`)
    rest = rest.alternate
  }

  const blocks = [...steps, `return ${textOf(rest)}`]

  return blocks.join('\n\n')
}

/** Replaces a condition inside a condition with `if` blocks. It fixes only a returned value. */
export const nestedCondition = defineRule({
  meta: { type: 'suggestion', fixable: 'code' },

  create: (context) => {
    function checkTernary(node: Conditional): void {
      if (isInsideCondition(node) || !hasNestedCondition(node)) {
        return
      }

      context.report({
        node,
        message: 'Use `if` blocks or a function for a condition inside a condition.',

        fix: (fixer) => {
          const { sourceCode } = context
          const { parent } = node

          if (sourceCode.getCommentsInside(node).length > 0) {
            return null
          }

          if (parent.type === 'ReturnStatement') {
            return fixer.replaceText(parent, toReturns(context, node))
          }

          if (parent.type !== 'ArrowFunctionExpression' || parent.body !== node) {
            return null
          }

          const arrow = sourceCode.getTokenBefore(node, { filter: (token) => token.value === '=>' })

          if (!arrow) {
            return null
          }

          const body = ` {\n${toReturns(context, node)}\n}`

          return fixer.replaceTextRange([arrow.range[1], parent.range[1]], body)
        },
      })
    }

    return {
      ConditionalExpression: checkTernary,
    }
  },
})
