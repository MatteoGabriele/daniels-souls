import { defineRule, type Context, type ESTree } from 'vite-plus/lint/plugins'
import { isMultiLine } from '../lines.ts'
import { findAll, isFunction } from '../nodes.ts'

type Node = ESTree.Node

const isLongFunction = (node: Node): boolean => isFunction(node) && isMultiLine(node)

/** Returns true for `{ stop: () => ... }`. A getter must stay in its object. */
function hasFunctionProperty(node: Node): boolean {
  if (node.type !== 'ObjectExpression') {
    return false
  }

  const plainProperties = node.properties.filter((property) => property.type === 'Property')
  const values = plainProperties.filter(({ kind }) => kind === 'init').map(({ value }) => value)

  return values.some(isFunction)
}

function isGetter(node: Node | null): boolean {
  return node?.type === 'Property' && node.kind !== 'init'
}

function checkValue(context: Context, value: Node): void {
  if (isFunction(value) || hasFunctionProperty(value)) {
    context.report({
      node: value,
      message: 'Create this function first. Then return it by its name.',
    })
  }
}

/** Reports a function that the code creates inside a `return`. */
export const plainReturn = defineRule({
  meta: { type: 'suggestion' },

  create: (context) => {
    function checkReturn({ argument }: ESTree.ReturnStatement): void {
      if (!argument) {
        return
      }

      checkValue(context, argument)

      const longFunctions = findAll(context, argument, isLongFunction)
      const work = longFunctions.filter((node) => node !== argument && !isGetter(node.parent))

      if (work.length > 0 && !hasFunctionProperty(argument)) {
        context.report({
          node: argument,
          message: 'Give a name to this result first. Then return it by its name.',
        })
      }
    }

    function checkArrow({ body }: ESTree.ArrowFunctionExpression): void {
      checkValue(context, body)
    }

    return { ReturnStatement: checkReturn, ArrowFunctionExpression: checkArrow }
  },
})
