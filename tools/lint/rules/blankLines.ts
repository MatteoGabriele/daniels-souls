import { defineRule, type Context, type ESTree, type Ranged } from 'vite-plus/lint/plugins'
import { addBlankLineAfter, hasBlankLineBetween, isMultiLine } from '../lines.ts'

type Node = ESTree.Node

type Kind = 'import' | 'reexport' | 'variable' | 'exit' | 'block' | 'overload' | 'other'

const EXITS = new Set(['ReturnStatement', 'ThrowStatement', 'BreakStatement', 'ContinueStatement'])

function kindOf(node: Node): Kind {
  if (node.type === 'ImportDeclaration') {
    return 'import'
  }

  if (node.type === 'ExportAllDeclaration') {
    return 'reexport'
  }

  if (node.type === 'ExportNamedDeclaration') {
    return node.declaration ? kindOf(node.declaration) : 'reexport'
  }

  if (node.type === 'TSDeclareFunction') {
    return 'overload'
  }

  if (EXITS.has(node.type)) {
    return 'exit'
  }

  if (isMultiLine(node)) {
    return 'block'
  }

  return node.type === 'VariableDeclaration' ? 'variable' : 'other'
}

function needsBlankLine(before: Kind, after: Kind): boolean {
  if (before !== after) {
    return !(before === 'overload' && after === 'block')
  }

  return before === 'block'
}

/** Ignores a semicolon that is at the start of the next line, like in `;[1, 2].forEach(run)`. */
function endOf(context: Context, statement: Node): Ranged {
  const [previous, last] = context.sourceCode.getLastTokens(statement, 2)
  const isOnNextLine = previous && last && previous.loc.end.line < last.loc.start.line

  if (last?.value === ';' && isOnNextLine) {
    return previous
  }

  return statement
}

function checkStatements(context: Context, statements: readonly Node[]): void {
  statements.forEach((after, index) => {
    const before = statements[index - 1]

    if (!before || !needsBlankLine(kindOf(before), kindOf(after))) {
      return
    }

    const end = endOf(context, before)

    if (hasBlankLineBetween(context, end, after)) {
      return
    }

    context.report({
      node: after,
      message: 'Put an empty line between two different steps.',
      fix: addBlankLineAfter(context, end, after),
    })
  })
}

/** Separates declarations, actions, blocks and exits with an empty line. */
export const blankLines = defineRule({
  meta: { type: 'layout', fixable: 'whitespace' },

  create: (context) => {
    function checkProgram(node: ESTree.Program): void {
      checkStatements(context, node.body)
    }

    function checkBlock(node: ESTree.BlockStatement): void {
      checkStatements(context, node.body)
    }

    function checkCase(node: ESTree.SwitchCase): void {
      checkStatements(context, node.consequent)
    }

    return {
      Program: checkProgram,
      BlockStatement: checkBlock,
      SwitchCase: checkCase,
    }
  },
})
