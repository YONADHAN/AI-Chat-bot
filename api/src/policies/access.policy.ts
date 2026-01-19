type ToolName = 'getAllEmployees' | 'getDepartments'

export function checkAccess(toolName: ToolName) {
  const ALLOWED_TOOLS: ToolName[] = [
    'getAllEmployees',
    'getDepartments',
  ]

  if (!ALLOWED_TOOLS.includes(toolName)) {
    throw new Error(`Access denied for tool: ${toolName}`)
  }
}
