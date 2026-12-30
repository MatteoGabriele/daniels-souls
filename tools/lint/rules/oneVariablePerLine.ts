import { defineRule, type ESTree } from 'vite-plus/lint/plugins'

/** Replaces `const [a, b] = [1, 2]` with one declaration for each variable. */
export const oneVariablePerLine = defineRule({
  meta: { type: 'suggestion', fixable: 'code' },

  create: (context) => {
    function checkDeclaration(node: ESTree.VariableDeclaration): void {
      const [declarator] = node.declarations

      if (declarator?.id.type !== 'ArrayPattern' || declarator.init?.type !== 'ArrayExpression') {
        return
      }

      const names = declarator.id.elements
      const values = declarator.init.elements

      context.report({
        node,
        message: 'Declare each variable on its own line.',

        fix: (fixer) => {
          const { sourceCode } = context

          const isSimple =
            node.declarations.length === 1 &&
            names.length === values.length &&
            names.every((name) => name?.type === 'Identifier') &&
            values.every((value) => value !== null && value.type !== 'SpreadElement')

          if (!isSimple) {
            return null
          }

          const lines = names.map((name, index) => {
            const value = values[index]

            if (name && value) {
              return `${node.kind} ${sourceCode.getText(name)} = ${sourceCode.getText(value)}`
            }

            return ''
          })

          return fixer.replaceText(node, lines.join('\n'))
        },
      })
    }

    return {
      VariableDeclaration: checkDeclaration,
    }
  },
})
