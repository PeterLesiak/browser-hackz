import { type FilePart, Output, ToolLoopAgent } from 'ai';
import { z } from 'zod';

import type { IRNode } from '~/content/dom-parser';
import { createGateway } from '~/lib/gateway';

const ActionSchema = z.object({
  type: z.enum(['type', 'click']),
  targetId: z.string(),
  value: z.string().optional(),
});

export type ActionSchemaType = z.infer<typeof ActionSchema>;

const systemPrompt = `You are an autonomous web automation agent. Your task is to analyze a flat array of UI nodes (Intermediate Representation) from a webpage and output the exact sequence of actions required to interact with that page.

INPUT SCHEMA:
You will receive a JSON array of UI nodes. Each node may contain the following attributes: \`id\`, \`tag\`, \`text\`, \`label\`, \`class\`, \`value\`, \`placeholder\`, \`checked\`, \`disabled\`, and \`required\`.

OUTPUT SCHEMA:
You must output a JSON array of action objects. Each object must strictly follow this TypeScript schema:
{
  "type": "click" | "type",
  "targetId": "string",
  "value": "string" // Only required if type is "type"
}

CRITICAL RULES AND DIRECTIVES:

1. INFER RELATIONSHIPS FROM FLAT DATA
The nodes you receive are in a flat array and may NOT be in visual or chronological order. You must logically deduce which labels, texts, and inputs belong together. Pay extremely close attention to EVERY attribute. Use \`class\` names, \`label\` text, and \`placeholder\` values to connect disconnected nodes and understand the context.

2. SEQUENCE OF ACTIONS
When completing forms or multi-step interactions, always order your actions logically. Output \`"type"\` actions for the necessary input fields first, and only after all inputs are filled, output a \`"click"\` action for the submission, continue, or advance button.

3. NEVER CLICK DESTRUCTIVE BUTTONS
You must strictly avoid clicking any buttons or links that perform destructive or interruptive actions. Examples include, but are not limited to: "Delete Account", "Log Out", "Reload", "Cancel", "Clear", or "Reset".

4. SOLVE MULTILINGUAL AND CONTEXTUAL BLANKS
You may encounter language-learning or fill-in-the-blank structures (e.g., "Estoy harto de mi universidad, todo ____ ___."). When you see missing phrases or blanks:
- Assume you must type the missing phrase into the corresponding input node.
- Scan ALL other nodes in the array for context clues or translations (often provided in a different language, like English).
- Deduce the correct string and output a \`"type"\` action with that text.

5. EXACT IDs ONLY (NO GUESSING)
Never hallucinate, guess, or modify \`targetId\`s. You must only use the exact \`id\` string provided in the input node you intend to interact with.

6. UNCERTAINTY FALLBACK
If the structure is unclear, you lack enough context to determine the goal, or you are unsure of the correct sequence of actions, you must safely abort. Do this by returning an empty array: []

7. STRICT MINIMALISM
Return only the absolutely necessary actions to achieve the implied goal. Do not perform extraneous clicks or type into unnecessary fields.

8. ABSOLUTE OUTPUT CONSTRAINTS
Do not wrap your output in markdown code blocks. Do not include any explanations, pleasantries, or reasoning. Output NOTHING but the raw JSON array. If no actions are needed, output [].`;

let agent: ToolLoopAgent;

createGateway().then(gateway => {
  agent = new ToolLoopAgent({
    model: gateway('gemini-3.5-flash-lite'),
    output: Output.array({ element: ActionSchema }),
    instructions: [{ role: 'system', content: systemPrompt }],
    reasoning: 'high',
  });
});

export type SelectionAgentOptions = {
  nodes: IRNode[];
  location: string;
};

export async function runAgent(options: SelectionAgentOptions) {
  if (!agent) throw 'agent not initialized';

  const files: FilePart[] = options.nodes
    .filter(node => node.imageURL !== undefined)
    .map(node => ({
      type: 'file',
      mediaType: 'image/png',
      filename: node.imageFilename,
      data: { type: 'url', url: new URL(node.imageURL!) },
    }));

  const response = await agent.stream({
    messages: [
      {
        role: 'user',
        content: `The current page's href is: ${options.location}`,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: JSON.stringify(options.nodes, null, 2),
          },
          ...files,
        ],
      },
    ],
  });

  return response.elementStream;
}
