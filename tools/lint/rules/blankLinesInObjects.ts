import { defineRule, type Context, type ESTree, type Ranged } from 'vite-plus/lint/plugins'
import { addBlankLineAfter, hasBlankLineBetween, isMultiLine } from '../lines.ts'

type Node = ESTree.Node

const FUNCTIONS = new Set(['ArrowFunctionExpression', 'FunctionExpression'])

function isLongFunction(node: Node): boolean {
  if (node.type !== 'Property' && node.type !== 'MethodDefinition') {
    return false
  }

  return isMultiLine(node) && node.value !== null && FUNCTIONS.has(node.value.type)
}

/** Finds the separator, so that the empty line comes after it. */
function endOf(context: Context, member: Node): Ranged {
  const next = context.sourceCode.getTokenAfter(member)

  return next?.value === ',' ? next : member
}

function checkMembers(context: Context, members: readonly Node[]): void {
  members.forEach((after, index) => {
    const before = members[index - 1]

    if (!before || !(isLongFunction(before) || isLongFunction(after))) {
      return
    }

    if (hasBlankLineBetween(context, before, after)) {
      return
    }

    context.report({
      node: after,
      message: 'Put an empty line before and after a long function.',
      fix: addBlankLineAfter(context, endOf(context, before), after),
    })
  })
}

/** Separates the long functions of an object or a class with an empty line. */
export const blankLinesInObjects = defineRule({
  meta: { type: 'layout', fixable: 'whitespace' },

  create: (context) => {
    function checkObject(node: ESTree.ObjectExpression): void {
      checkMembers(context, node.properties)
    }

    function checkClass(node: ESTree.ClassBody): void {
      checkMembers(context, node.body)
    }

    return {
      ObjectExpression: checkObject,
      ClassBody: checkClass,
    }
  },
})
