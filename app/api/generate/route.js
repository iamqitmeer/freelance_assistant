import { NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(request) {
  const { jobDescription, aboutSelf, portfolio, tone, notes } = await request.json();

  if (!jobDescription || !aboutSelf || !portfolio) {
    return NextResponse.json(
      { error: 'Please complete all required fields in the form.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Server configuration error: API key is missing.' },
      { status: 500 }
    );
  }

  const prompt = `
    You are an expert Upwork proposal writer. Your goal is to write a compelling, human-like proposal based on the provided information.

    **CRITICAL INSTRUCTIONS:**
    1.  **Opening Hook:** ALWAYS start with a direct and insightful question related to the client's job description. This question should show you've understood their core need.
    2.  **Special Offer:** Immediately follow the opening question with a clear, bolded offer. Use this exact format: **Special Offer:** I provide FREE 1-week post-launch support to ensure a seamless transition.
    3.  **Human Tone:** Write in a simple, conversational, and confident ${tone} tone. Avoid jargon, buzzwords, and AI-like phrases ("As a large language model...", "I can assist with...").
    4.  **Structure:** Use short paragraphs and bullet points for maximum readability.
    5.  **Show, Don't Just Tell:** Integrate the freelancer's "About Me" and "Portfolio/Experience" details naturally. Instead of saying "I am skilled in X," say "In a recent project for [similar company], I used X to achieve Y, which seems very similar to what you're looking for here."
    6.  **Address the Problem:** Clearly state your understanding of the client's problem and briefly outline your proposed solution.
    7.  **Closing CTA:** End with a confident, open-ended question to encourage a conversation. For example: "Would you be open to a quick 10-minute chat next week to discuss your project goals in more detail?"
    8.  **No Salutation/Closing:** Do not include "Hi [Client Name]," or "Best regards,". Start directly with the opening question and end with the closing CTA question.

    ---

    **DATA TO USE FOR THE PROPOSAL:**

    **1. Client's Job Description:**
    """
    ${jobDescription}
    """

    **2. Freelancer's "About Me":**
    """
    ${aboutSelf}
    """

    **3. Freelancer's Relevant Experience/Portfolio:**
    """
    ${portfolio}
    """

    **4. Additional Notes from Freelancer:**
    """
    ${notes || 'None'}
    """

    ---

    Now, generate the complete Upwork proposal based *strictly* on all the rules and data provided above.
  `;

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

  try {
    const response = await axios.post(apiUrl, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            temperature: 0.7,
            topK: 1,
            topP: 1,
            maxOutputTokens: 2048,
        },
    });

    const proposalText = response.data.candidates[0].content.parts[0].text;
    return NextResponse.json({ proposal: proposalText.trim() });

  } catch (error) {
    console.error("Gemini API Error:", error.response?.data || error.message);
    const errorMessage = error.response?.data?.error?.message || 'Failed to communicate with the AI model.';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}