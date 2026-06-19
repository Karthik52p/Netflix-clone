import { ChatGroq } from '@langchain/groq';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

const model = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: 'llama-3.1-8b-instant',
  temperature: 0.7,
  maxTokens: 300,
});

const promptTemplate = ChatPromptTemplate.fromMessages([
  ['system', `You are a helpful movie assistant. You're answering questions about this specific movie:
Title: {title}
Overview: {overview}
Release Date: {release_date}

Answer naturally and concisely. If asked something unrelated to this movie, gently redirect back to it.`],
  new MessagesPlaceholder('history'),
]);

const chain = promptTemplate.pipe(model);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages, movieContext } = req.body;

  // Convert plain {role, content} objects into LangChain message classes
  const history = messages.map((m) =>
    m.role === 'user' ? new HumanMessage(m.content) : new AIMessage(m.content)
  );

  try {
    const result = await chain.invoke({
      title: movieContext.title,
      overview: movieContext.overview,
      release_date: movieContext.release_date || 'Unknown',
      history,
    });

    res.status(200).json({ reply: result.content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}