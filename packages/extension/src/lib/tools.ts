import { tool, type InferUITools, type UIMessage } from 'ai';
import { z } from 'zod';

export const askUser = tool({
  description:
    'Ask the user clarifying questions when their request is ambiguous. Provide one or more questions, each with exactly 3 short, distinct answer choices. The user can also answer in their own words.',
  inputSchema: z.object({
    questions: z
      .array(
        z.object({
          question: z.string().describe('The question to ask'),
          choices: z
            .array(z.string())
            .length(3)
            .describe('Exactly three short answer choices'),
        }),
      )
      .min(1)
      .describe('The questions to ask the user'),
  }),
  outputSchema: z
    .array(z.object({ question: z.string(), answer: z.string() }))
    .describe("The user's answer to each question"),
});

export const baseTools = { askUser };

export type ChatUIMessage = UIMessage<
  { reasoningDurations?: Record<number, number> },
  never,
  InferUITools<typeof baseTools>
>;

export type ChatMessagePart = ChatUIMessage['parts'][number];

export type TextMessagePart = Extract<ChatMessagePart, { type: 'text' }>;

export type ReasoningMessagePart = Extract<ChatMessagePart, { type: 'reasoning' }>;

export type SourceUrlPart = Extract<ChatMessagePart, { type: 'source-url' }>;

export type AskUserToolPart = Extract<ChatMessagePart, { type: 'tool-askUser' }>;
