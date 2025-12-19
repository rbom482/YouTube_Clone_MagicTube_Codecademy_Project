// API key comes from local config.js (NOT committed)
const API_KEY = window.YT_API_KEY || "";

const searchInput = document.getElementById("search-text");
const videosList = document.getElementById("videos-list");
const statusArea = document.getElementById("status-area");

function setStatus(message, isError = false) {
  statusArea.innerHTML = message
    ? `<div class="${isError ? "text-danger" : "text-muted"}">${message}</div>`
    : "";
}

async function searchYTVideos() {
  const searchText = searchInput.value.trim();

  if (!searchText) {
    setStatus("Type search terms here");
    return;
  }

  if (!API_KEY) {
    setStatus("API key missing (local config.js)", true);
    return;
  }

  setStatus("Searching");
  videosList.innerHTML = "";

  const API_URL =
    `https://www.googleapis.com/youtube/v3/search` +
    `?key=${API_KEY}` +
    `&part=snippet` +
    `&q=${searchText}` +
    `&type=video` +
    `&maxResults=20` +
    `&videoDuration=long`;

  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    displayVideos(data);
    setStatus(`Results loaded`);
  } catch (err) {
    console.error(err);
    setStatus("Error fetching videos", true);
  }
}

function displayVideos(data) {
  videosList.innerHTML = "";

  data.items.forEach((video) => {
    const col = document.createElement("div");
    col.className = "col-xl-4 col-lg-6 col-md-12";

    const card = document.createElement("div");
    card.className = "video-card";

    const iframe = document.createElement("iframe");
    iframe.className = "video-frame";
    iframe.src = `https://www.youtube.com/embed/${video.id.videoId}`;
    iframe.allowFullscreen = true;

    const meta = document.createElement("div");
    meta.className = "video-meta";

    meta.innerHTML = `
      <div class="video-title">${video.snippet.title}</div>
      <div class="video-channel">by ${video.snippet.channelTitle}</div>
    `;

    card.appendChild(iframe);
    card.appendChild(meta);
    col.appendChild(card);
    videosList.appendChild(col);
  });
}

// Badge logic
const badges = document.getElementsByClassName("badge");

Array.from(badges).forEach((badge) => {
  badge.addEventListener("click", () => {
    clearActiveBadges();
    badge.classList.add("text-bg-light");
    badge.classList.remove("text-bg-dark");
    searchInput.value = badge.innerText;
    searchYTVideos();
  });
});

function clearActiveBadges() {
  Array.from(badges).forEach((badge) => {
    badge.classList.remove("text-bg-light");
    badge.classList.add("text-bg-dark");
  });
}

function clearResults() {
  videosList.innerHTML = "";
  searchInput.value = "";
  clearActiveBadges();
  setStatus("Cleared");
}

// Enter key support
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchYTVideos();
});
