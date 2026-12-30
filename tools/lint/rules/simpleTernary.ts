import { defineRule, type Context, type ESTree } from 'vite-plus/lint/plugins'
import { isMultiLine } from '../lines.ts'
import { findAll, isFunction, parentOf } from '../nodes.ts'

type Node = ESTree.Node
type Ternary = ESTree.ConditionalExpression

const MAX_OPERATORS = 2

/** The places where a ternary is the whole value and not a part of a longer line. */
const VALUE_PLACES = new Set([
  'ArrowFunctionExpression',
  'AssignmentExpression',
  'ConditionalExpression',
  'Property',
  'ReturnStatement',
  'VariableDeclarator',
])

function isOperator(node: Node): boolean {
  return node.type === 'BinaryExpression' || node.type === 'LogicalExpression'
}

function isComplex(context: Context, node: Ternary): boolean {
  const operators = findAll(context, node, isOperator)
  const functions = findAll(context, node.test, isFunction)
  const hasLongTest = node.test.type === 'LogicalExpression' || functions.length > 0

  return hasLongTest || isMultiLine(node) || operators.length > MAX_OPERATORS
}

/** Reports a ternary that is long, or that is a part of a longer expression. */
export const simpleTernary = defineRule({
  meta: { type: 'suggestion' },

  create: (context) => {
    function checkTernary(node: Ternary): void {
      const place = parentOf(node)?.type ?? ''

      if (!VALUE_PLACES.has(place)) {
        context.report({ node, message: 'Give a name to the result of this ternary.' })

        return
      }

      if (isComplex(context, node)) {
        context.report({
          node,
          message: 'This ternary does too much. Use `if` blocks, or give a name to its condition.',
        })
      }
    }

    return {
      ConditionalExpression: checkTernary,
    }
  },
})
