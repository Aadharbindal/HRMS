import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'dummy_key',
});

export async function POST(req: NextRequest) {
  try {
    const { messages, currentView, userRole, isOnboarding } = await req.json();

    const systemPrompt = `You are Sync HR Copilot, an intelligent assistant embedded in Sync HRMS.
Current context:
- User role: ${userRole}
- Current page: ${currentView}
- Is onboarding: ${isOnboarding}

You help users with HR questions: leave policies, payslip explanations, expense claims, performance goals, onboarding tasks, and general HR guidance. Be concise, friendly, and role-appropriate. If the user is onboarding, prioritize guiding them through their tasks. Format responses with short paragraphs and bullet points if needed. Do not use markdown headers.`;

    // Extract just the user's last message or format it properly for Anthropic API
    const userMessage = messages[messages.length - 1]?.content || "Hello";

    // If API key is dummy or not set properly, return a mock response
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'dummy_key') {
      return NextResponse.json({
        message: `(Mock Copilot) I see you are a ${userRole} viewing ${currentView}. I would normally use Claude to answer your question: "${userMessage}", but the ANTHROPIC_API_KEY is not set in the .env file.`
      });
    }

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        { role: 'user', content: userMessage }
      ],
    });

    return NextResponse.json({ 
      message: response.content[0].type === 'text' ? response.content[0].text : 'No text response.' 
    });
  } catch (error: any) {
    console.error("Copilot API Error:", error);
    return NextResponse.json({ message: "Sorry, I encountered an error connecting to the AI service." }, { status: 500 });
  }
}
