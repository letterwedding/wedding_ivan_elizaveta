const RSVP_ENDPOINT = "https://script.google.com/macros/s/AKfycbxacTdjj3CGDK4_eMhlvJeB5U2o1ZAMe66tAyMi2c95pu-ce435ppED2VIRS2z1I2Ek8Q/exec";
const form = document.querySelector("#guest-form");
const statusText = form.querySelector(".form-message");
const sendButton = form.querySelector("button");
let lastPayload = "";
let requestId;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sendButton.disabled) return;
  const fullName = form.elements.fullName.value.trim();
  if (!fullName) {
    form.elements.fullName.setCustomValidity("Укажите, пожалуйста, ваше ФИО.");
    form.elements.fullName.reportValidity();
    return;
  }
  const attendance = form.elements.attendance.value;
  const payload = JSON.stringify([fullName, attendance]);
  if (lastPayload !== payload) {
    requestId = crypto.randomUUID();
    lastPayload = payload;
  }
  sendButton.disabled = true;
  form.elements.fullName.readOnly = true;
  form.elements.attendance.disabled = true;
  statusText.classList.remove("error");
  statusText.textContent = "Отправляем ответ…";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(RSVP_ENDPOINT, {
      method: "POST",
      body: new URLSearchParams({fullName, attendance, requestId}),
      credentials: "omit",
      signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok || !result.ok || result.requestId !== requestId) throw new Error();
    statusText.textContent = "Спасибо! Ваш ответ записан.";
    sendButton.hidden = true;
    sendButton.style.display = "none";
  } catch {
    statusText.classList.add("error");
    statusText.textContent = "Не удалось подтвердить запись. Пожалуйста, повторите отправку.";
    sendButton.disabled = false;
    form.elements.fullName.readOnly = false;
    form.elements.attendance.disabled = false;
  } finally {
    clearTimeout(timeout);
  }
});
form.elements.fullName.addEventListener("input", () => form.elements.fullName.setCustomValidity(""));
