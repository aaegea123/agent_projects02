const openBtn = document.getElementById("open-chat");
const closeBtn = document.getElementById("close-chat");
const widget = document.getElementById("chat-widget");
const messagesEl = document.getElementById("chat-messages");
const input = document.getElementById("chat-input");
const sendBtn = document.getElementById("chat-send");

openBtn.addEventListener("click", () => {
  widget.style.display = "flex";
  widget.style.flexDirection = "column";
  input.focus();
});
closeBtn.addEventListener("click", () => { widget.style.display = "none"; });

function addMessage(text, role) {
  const div = document.createElement("div");
  div.className = `chat-msg ${role}`;
  div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

async function sendMessage() {
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  sendBtn.disabled = true;

  addMessage(text, "user");
  const loadingMsg = addMessage("Thinking...", "bot loading");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        data: window.restaurantData || null,
      }),
    });

    const json = await res.json();
    loadingMsg.textContent = json.reply || "Sorry, I could not generate a response.";
    loadingMsg.classList.remove("loading");
  } catch {
    loadingMsg.textContent = "Connection error. Please try again.";
    loadingMsg.classList.remove("loading");
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});
