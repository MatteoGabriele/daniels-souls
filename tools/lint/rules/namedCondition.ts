import { defineRule, type Context, type ESTree } from 'vite-plus/lint/plugins'
import { findAll, isFunction } from '../nodes.ts'

type Node = ESTree.Node

const LIST_CHECKS = new Set(['every', 'some'])

function isListCheck(node: Node): boolean {
  if (node.type !== 'CallExpression' || node.callee.type !== 'MemberExpression') {
    return false
  }

  const { property } = node.callee

  return property.type === 'Identifier' && LIST_CHECKS.has(property.name)
}

function checkTest(context: Context, test: Node): void {
  const work = findAll(context, test, (node) => isFunction(node) || isListCheck(node))

  if (work.length > 0) {
    context.report({ node: test, message: 'Give a name to this condition before you use it.' })
  }
}

/** Reports an `if` or a `while` that searches a list inside its condition. */
export const namedCondition = defineRule({
  meta: { type: 'suggestion' },

  create: (context) => {
    function checkIf({ test }: ESTree.IfStatement): void {
      checkTest(context, test)
    }

    function checkWhile({ test }: ESTree.WhileStatement): void {
      checkTest(context, test)
    }

    return {
      IfStatement: checkIf,
      WhileStatement: checkWhile,
    }
  },
})
