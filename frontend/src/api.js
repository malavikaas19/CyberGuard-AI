
const API_BASE_URL = "http://127.0.0.1:8000/api";

// Get all security events from Django
export async function getSecurityEvents() {
  const response = await fetch(`${API_BASE_URL}/events/`);

  if (!response.ok) {
    throw new Error("Unable to fetch security events.");
  }

  return response.json();
}

// Add a security event and receive ML classification
export async function addSecurityEvent(eventData) {
  const response = await fetch(`${API_BASE_URL}/events/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(eventData),
  });

  if (!response.ok) {
    throw new Error("Unable to add security event.");
  }

  return response.json();
}

// Send questions to the Ollama AI Assistant through Django
export async function askAIAssistant(question) {
  const response = await fetch(`${API_BASE_URL}/ai/chat/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question: question,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to connect to AI Assistant.");
  }

  return response.json();
}
