import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

type Node = ESTree.Node

const MAX_WEIGHT = 11

/** Reports a line with too many calls, functions, lists and operators. */
export const crowdedLine = defineRule({
  meta: { type: 'suggestion' },

  create: (context) => {
    const weights = new Map<number, number>()

    function add(node: Node, weight: number): void {
      const { line } = node.loc.start

      weights.set(line, (weights.get(line) ?? 0) + weight)
    }

    const addPart = (node: Node): void => add(node, 1)
    const addCall = (node: Node): void => add(node, 2)
    const addFunctionOrTernary = (node: Node): void => add(node, 3)
    const addCondition = (node: ESTree.LogicalExpression): void => add(node.right, 1)

    function reportCrowdedLines(): void {
      for (const [line, weight] of weights) {
        if (weight > MAX_WEIGHT) {
          context.report({
            loc: { line, column: 0 },
            message: 'Too much happens on this line. Give names to its parts.',
          })
        }
      }
    }

    return {
      ArrayExpression: addPart,
      ArrowFunctionExpression: addFunctionOrTernary,
      BinaryExpression: addPart,
      CallExpression: addCall,
      ConditionalExpression: addFunctionOrTernary,
      LogicalExpression: addCondition,
      NewExpression: addCall,
      ObjectExpression: addPart,
      SpreadElement: addPart,
      TemplateLiteral: addPart,
      'Program:exit': reportCrowdedLines,
    }
  },
})
