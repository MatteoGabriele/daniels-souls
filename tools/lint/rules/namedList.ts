import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

type Node = ESTree.Node

/** Returns true for a list with its own values. A copy, like `[...names]`, has no values of its own. */
function isUnnamedList(node: Node): boolean {
  if (node.type !== 'ArrayExpression') {
    return false
  }

  const [first] = node.elements
  const isCopy = node.elements.length === 1 && first?.type === 'SpreadElement'

  return !isCopy
}

const message = 'Give a name to this list, so that the reader knows what it holds.'

/** Reports a list that the code uses before it has a name, like `[2, 9].map(...)`. */
export const namedList = defineRule({
  meta: { type: 'suggestion' },

  create: (context) => {
    function checkMember({ object }: ESTree.MemberExpression): void {
      if (isUnnamedList(object)) {
        context.report({ node: object, message })
      }
    }

    function checkLoop({ right }: ESTree.ForOfStatement): void {
      if (isUnnamedList(right)) {
        context.report({ node: right, message })
      }
    }

    return {
      MemberExpression: checkMember,

      ForOfStatement: checkLoop,
    }
  },
})
