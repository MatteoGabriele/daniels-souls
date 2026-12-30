import { defineRule, type ESTree } from 'vite-plus/lint/plugins'
import { findAll } from '../nodes.ts'

type Node = ESTree.Node

const isCall = (node: Node): boolean => node.type === 'CallExpression'

/** Reports a `for` loop that calculates its limits in its first line. */
export const plainLoop = defineRule({
  meta: { type: 'suggestion' },

  create: (context) => {
    function checkLoop(node: ESTree.ForStatement): void {
      const startCalls = node.init ? findAll(context, node.init, isCall) : []
      const endCalls = node.test ? findAll(context, node.test, isCall) : []

      if (startCalls.length > 0 || endCalls.length > 0) {
        context.report({
          node,
          message: 'Give names to the start and the end of this loop before the loop.',
        })
      }
    }

    return {
      ForStatement: checkLoop,
    }
  },
})
