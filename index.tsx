/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

// --- DOM Element References ---
const topicEl = document.getElementById('topic') as HTMLTextAreaElement;
const toneEl = document.getElementById('tone') as HTMLSelectElement;
const lengthEl = document.getElementById('length') as HTMLSelectElement;
const promptForm = document.getElementById('promptForm') as HTMLFormElement;
const generateBtn = document.getElementById('generate') as HTMLButtonElement;
const spinner = document.getElementById('spinner') as HTMLDivElement;
const counter = document.getElementById('counter') as HTMLDivElement;
const outputArea = document.getElementById('outputArea') as HTMLElement;
const resultEl = document.getElementById('result') as HTMLDivElement;
const copyBtn = document.getElementById('copyBtn') as HTMLButtonElement;

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Updates the word and character count display.
 */
function updateCounter() {
  const text = topicEl.value;
  const wordCount = (text.match(/\S+/g) || []).length;
  const charCount = text.length;
  counter.textContent = `${wordCount} words · ${charCount} chars`;
}

/**
 * Sets the loading state for the UI.
 * @param {boolean} isLoading - Whether the app is in a loading state.
 */
function setLoading(isLoading: boolean) {
  if (isLoading) {
    spinner.classList.remove('hidden');
    generateBtn.disabled = true;
    topicEl.disabled = true;
    toneEl.disabled = true;
    lengthEl.disabled = true;
  } else {
    spinner.classList.add('hidden');
    generateBtn.disabled = false;
    topicEl.disabled = false;
    toneEl.disabled = false;
    lengthEl.disabled = false;
  }
}

/**
 * Handles the form submission to generate content.
 * @param {Event} e - The form submission event.
 */
async function generateContent(e: Event) {
  e.preventDefault();
  if (!topicEl.value.trim()) {
    return;
  }

  setLoading(true);
  outputArea.hidden = true;
  resultEl.innerHTML = '';

  const topic = topicEl.value;
  const tone = toneEl.value;
  const length = lengthEl.value;

  const systemInstruction = `You are an honest content writer. You write short, clear, and natural content that is direct and gets straight to the point, avoiding fluff and corporate jargon. Focus on authenticity and clarity. The user will provide a topic, a tone, and a desired length.`;

  const prompt = `Topic: "${topic}"\nTone: ${tone}\nDesired Length: ${length}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const text = response.text;
    resultEl.textContent = text;
    outputArea.hidden = false;
  } catch (error) {
    console.error('Error generating content:', error);
    resultEl.textContent = 'An error occurred while generating content. Please try again.';
    outputArea.hidden = false;
  } finally {
    setLoading(false);
  }
}

/**
 * Copies the generated result to the clipboard.
 */
async function copyResult() {
  try {
    await navigator.clipboard.writeText(resultEl.textContent || '');
    copyBtn.textContent = 'Copied!';
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 2000);
  } catch (err) {
    console.error('Failed to copy text: ', err);
  }
}


// --- Event Listeners ---
topicEl.addEventListener('input', updateCounter);
promptForm.addEventListener('submit', generateContent);
copyBtn.addEventListener('click', copyResult);

// --- Initial State ---
updateCounter();