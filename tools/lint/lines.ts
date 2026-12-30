import type { Context, ESTree, Fix, Fixer, Ranged } from 'vite-plus/lint/plugins'

type Node = ESTree.Node

export function isMultiLine(node: Node): boolean {
  return node.loc.start.line !== node.loc.end.line
}

/** Returns true when an empty line, or a comment after an empty line, is between two nodes. */
export function hasBlankLineBetween(context: Context, before: Ranged, after: Ranged): boolean {
  const text = context.sourceCode.text.slice(before.range[1], after.range[0])

  return /\n[ \t]*\r?\n/.test(text)
}

/** Adds an empty line at the end of the line that holds the last character of the node. */
export function addBlankLineAfter(
  context: Context,
  node: Ranged,
  next: Ranged,
): (fixer: Fixer) => Fix {
  const { text } = context.sourceCode
  const lineEnd = text.indexOf('\n', node.range[1])
  const isOnSameLine = lineEnd === -1 || lineEnd > next.range[0]

  function addLine(fixer: Fixer): Fix {
    if (isOnSameLine) {
      return fixer.insertTextBeforeRange(next.range, '\n\n')
    }

    return fixer.insertTextAfterRange([node.range[0], lineEnd], '\n')
  }

  return addLine
}
