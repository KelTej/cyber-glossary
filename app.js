const API_KEY = "YOUR_API_KEY_HERE";
const API_URL = "https://api.anthropic.com/v1/messages";

const termInput = document.getElementById("termInput");
const searchBtn = document.getElementById("searchBtn");
const resultSection = document.getElementById("result");
const loadingSection = document.getElementById("loading");

searchBtn.addEventListener("click", () => search());

termInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") search();
});

function quickSearch(term) {
  termInput.value = term;
  search();
}

async function search() {
  const term = termInput.value.trim();
  if (!term) {
    alert("Please enter a cybersecurity term to search.");
    return;
  }

  searchBtn.disabled = true;
  searchBtn.textContent = "Searching...";
  resultSection.style.display = "none";
  loadingSection.style.display = "block";

  const prompt = `You are a cybersecurity expert and educator. A user has searched for the term: "${term}"

Return ONLY a valid JSON object with no extra text, no markdown, no backticks.

The JSON must follow this exact structure:
{
  "term": "the proper name of the term",
  "category": "one of: Attack Vector, Defense, Protocol, Concept, Tool, Malware, Cryptography, Compliance, Networking",
  "plain_english": "a simple 1-2 sentence explanation anyone can understand",
  "technical_definition": "a precise technical definition 2-3 sentences",
  "real_world_example": "a specific real-world example of this term in action, 2-3 sentences",
  "related_terms": ["term1", "term2", "term3", "term4"],
  "threat_level": "one of: Informational, Low, Medium, High, Critical",
  "threat_score": a number from 0 to 100
}

If the term is not related to cybersecurity, still return the JSON but set category to "Not Security Related" and provide general information.`;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();
    const rawText = data.content[0].text.replace(/```json|```/g, "").trim();
    const result = JSON.parse(rawText);
    displayResult(result);

  } catch (error) {
    alert("Something went wrong. Check your API key and try again.");
    console.error(error);
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
    loadingSection.style.display = "none";
  }
}

function displayResult(r) {
  document.getElementById("termTitle").textContent = r.term;
  document.getElementById("termCategory").textContent = r.category;
  document.getElementById("plainEnglish").textContent = r.plain_english;
  document.getElementById("technicalDef").textContent = r.technical_definition;
  document.getElementById("realWorld").textContent = r.real_world_example;

  const relatedEl = document.getElementById("relatedTerms");
  relatedEl.innerHTML = "";
  r.related_terms.forEach(term => {
    const btn = document.createElement("button");
    btn.className = "related-tag";
    btn.textContent = term;
    btn.onclick = () => quickSearch(term);
    relatedEl.appendChild(btn);
  });

  const threatColors = {
    "Informational": { bar: "#00ccff", label: "#00ccff" },
    "Low": { bar: "#00ff99", label: "#00ff99" },
    "Medium": { bar: "#ffaa00", label: "#ffaa00" },
    "High": { bar: "#ff6b6b", label: "#ff6b6b" },
    "Critical": { bar: "#ff0044", label: "#ff0044" }
  };

  const colors = threatColors[r.threat_level] || threatColors["Medium"];
  const bar = document.getElementById("threatBar");
  bar.style.width = r.threat_score + "%";
  bar.style.background = colors.bar;
  bar.style.maxWidth = "200px";

  const label = document.getElementById("threatLabel");
  label.textContent = r.threat_level;
  label.style.color = colors.label;

  resultSection.style.display = "block";
}