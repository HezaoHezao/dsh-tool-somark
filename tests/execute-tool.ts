import type { Context } from '@deepseek-ai/cordis'
import { ToolCallId } from '@deepseek-ai/dsh-llm'
import type { ToolExecutionResult } from '@deepseek-ai/dsh-tools'

export async function executeTool(ctx: Context, name: string, args: unknown): Promise<ToolExecutionResult> {
  const { results } = await ctx.tools.execute({
    signal: new AbortController().signal,
    calls: [{ type: 'tool-call', id: ToolCallId('test-call'), name, arguments: JSON.stringify(args) }],
  })
  const [outcome] = results
  if (!outcome) throw new Error(`No result for ${name}`)
  return outcome.result
}
