import { GoogleGenerativeAI } from '@google/generative-ai'
import { getDepartments } from '../tools/department.tool.js'
import { getAllEmployees } from '../tools/employees.tool.js'

const tools = [
  {
    functionDeclarations: [
      {
        name: 'getDepartments',
        description: 'Get the list of all departments in the company',
      },
      {
        name: 'getAllEmployees',
        description:
          'Get the list of all employees with their names, emails, and departments',
      },
    ],
  },
]

const toolsMap: Record<string, Function> = {
  getDepartments,
  getAllEmployees,
}

export async function runGemini(history: any[], message: string) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({
    model: 'gemini-flash-latest',
    systemInstruction: `You are a helpful and friendly AI assistant.
    
    You have access to tools to look up company information.
    - Always use these tools when asked about employees or departments.
    - When listing data, ALWAYS format it beautifully using Markdown Tables.
    - NEVER show raw MongoDB ObjectIDs (like "696bd..."). Show the actual names instead.
    - Use bold headers and clean spacing.`,
    tools: tools,
  })

  const chat = model.startChat({
    history: history,
  })

  let result = await chat.sendMessage(message)
  let response = result.response
  let functionCalls = response.functionCalls()

  while (functionCalls && functionCalls.length > 0) {
    const call = functionCalls[0]
    const name = call.name
    const args = call.args

    console.log(`Calling tool: ${name}`)

    if (name in toolsMap) {
      const toolResult = await toolsMap[name](args)
      result = await chat.sendMessage([
        {
          functionResponse: {
            name: name,
            response: {
              result: toolResult,
            },
          },
        },
      ])
      response = result.response
      functionCalls = response.functionCalls()
    } else {
      console.error(`Tool ${name} not found`)
      break
    }
  }

  return response.text()
}
