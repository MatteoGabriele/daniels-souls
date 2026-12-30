import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

type Node = ESTree.Node

const MAX_OPERATORS = 6

type Operation = Extract<
  Node,
  { type: 'BinaryExpression' | 'LogicalExpression' | 'ConditionalExpression' }
>

function isOperation(node: Node): node is Operation {
  return (
    node.type === 'BinaryExpression' ||
    node.type === 'LogicalExpression' ||
    node.type === 'ConditionalExpression'
  )
}

function partsOf(node: Operation): Node[] {
  if (node.type === 'ConditionalExpression') {
    return [node.test, node.consequent, node.alternate]
  }

  return [node.left, node.right]
}

/** Returns the conditions of `a && b && c`, or of the same list with another operator. */
function conditionsOf(node: Node, operator: string): Node[] {
  if (node.type !== 'LogicalExpression' || node.operator !== operator) {
    return [node]
  }

  return partsOf(node).flatMap((part) => conditionsOf(part, operator))
}

/** Counts a list of conditions as its longest condition, because each one has its own line. */
function countOperators(node: Node): number {
  if (!isOperation(node)) {
    return 0
  }

  if (node.type === 'LogicalExpression') {
    const counts = conditionsOf(node, node.operator).map(countOperators)

    return 1 + Math.max(...counts)
  }

  return partsOf(node).reduce((total, part) => total + countOperators(part), 1)
}

/** Reports a calculation with too many operators. A name for each part makes it easier to read. */
export const denseExpression = defineRule({
  meta: { type: 'suggestion' },

  create: (context) => {
    function check(node: Operation): void {
      const isPart = isOperation(node.parent)
      const count = isPart ? 0 : countOperators(node)

      if (count <= MAX_OPERATORS) {
        return
      }

      context.report({
        node,
        message: `This calculation has ${count} operators. The limit is ${MAX_OPERATORS}. Give names to its parts.`,
      })
    }

    return {
      BinaryExpression: check,
      LogicalExpression: check,
      ConditionalExpression: check,
    }
  },
})
