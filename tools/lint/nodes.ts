import type { Context, ESTree } from 'vite-plus/lint/plugins'

type Node = ESTree.Node

function isNode(value: unknown): value is Node {
  return typeof value === 'object' && value !== null && 'type' in value
}

function childrenOf(context: Context, node: Node): Node[] {
  const keys = context.sourceCode.visitorKeys[node.type] ?? []
  const fields = Object.entries(node).filter(([key]) => keys.includes(key))
  const values = fields.flatMap(([, value]) => value)

  return values.filter(isNode)
}

/** Returns the node and all the nodes in it that pass the test. */
export function findAll(context: Context, node: Node, matches: (node: Node) => boolean): Node[] {
  const own = matches(node) ? [node] : []
  const inner = childrenOf(context, node).flatMap((child) => findAll(context, child, matches))

  return [...own, ...inner]
}

export function isFunction(node: Node): boolean {
  return node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression'
}

/** Returns the node around an expression. It skips the type assertions. */
export function parentOf(node: Node): Node | null {
  let { parent } = node

  while (parent?.type === 'TSAsExpression' || parent?.type === 'TSSatisfiesExpression') {
    parent = parent.parent
  }

  return parent
}
