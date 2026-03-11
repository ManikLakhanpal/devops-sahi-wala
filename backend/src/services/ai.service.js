const { ChatOpenAI } = require('@langchain/openai');
const { HumanMessage, SystemMessage } = require('@langchain/core/messages');

const config = require('../config');

const SYSTEM_PROMPT = `You are a professional sales analyst. Given quarterly sales data, generate a concise executive brief suitable for leadership.

Your brief should:
1. Summarize key metrics (total revenue, units sold, top products/regions)
2. Highlight notable trends and patterns
3. Provide 1-2 actionable recommendations

Keep the tone professional and the length to 2-3 paragraphs. Use clear, data-driven language.`;

/**
 * Generate an executive summary from sales data using LangChain + OpenAI
 * @param {string} dataString - Formatted sales data string from parser
 * @returns {Promise<string>} AI-generated summary
 */
async function generateSummary(dataString) {
  if (!config.openaiApiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const model = new ChatOpenAI({
    openAIApiKey: config.openaiApiKey,
    modelName: 'gpt-4o-mini',
    temperature: 0.3,
  });

  const messages = [
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage(
      `Please analyze the following sales data and generate an executive brief:\n\n${dataString}`
    ),
  ];

  const response = await model.invoke(messages);
  const content = response.content;
  return typeof content === 'string' ? content : String(content);
}

module.exports = {
  generateSummary,
};
