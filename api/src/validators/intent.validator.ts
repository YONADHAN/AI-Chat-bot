const BLOCKED = ['delete', 'remove', 'drop', 'update', 'insert']

export function validateIntent(message: string) {
  const lower = message.toLowerCase()
  if (BLOCKED.some(word => lower.includes(word))) {
    throw new Error('This action is not allowed')
  }
}
