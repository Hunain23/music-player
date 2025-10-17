console.log("Spotify Clone Script Running...");

let currentSong = new Audio();
let songs = [];
let currFolder = "";

// Format seconds to MM:SS
function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

// Get songs from list.json
async function getSongs(folder) {
  currFolder = folder;
  try {
    const res = await fetch(`/${folder}/list.json`);
    const data = await res.json();
    songs = data.songs;
  } catch (error) {
    console.error(`❌ Error loading list.json for ${folder}:`, error);
    songs = [];
  }

  // Show all songs in playlist
  const songUL = document.querySelector(".songList ul");
  songUL.innerHTML = "";

  if (!songs.length) {
    songUL.innerHTML = `<li>No songs found in this album.</li>`;
    return;
  }

  for (const song of songs) {
    songUL.innerHTML += `
      <li>
        <img class="invert" width="34" src="img/music.svg" alt="">
        <div class="info">
          <div>${song.replaceAll("%20", " ")}</div>
          <div>Unknown Artist</div>
        </div>
        <div class="playnow">
          <span>Play Now</span>
          <img class="invert" src="img/play.svg" alt="">
        </div>
      </li>`;
  }

  // Add click listeners
  Array.from(songUL.getElementsByTagName("li")).forEach((e, i) => {
    e.addEventListener("click", () => playMusic(songs[i]));
  });

  return songs;
}

// Play music
function playMusic(track, pause = false) {
  currentSong.src = `/${currFolder}/${track}`;
  if (!pause) {
    currentSong.play();
    play.src = "img/pause.svg";
  }
  document.querySelector(".songinfo").innerHTML = decodeURI(track);
  document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
}

// Display all albums from big.json
async function displayAlbums() {
  try {
    const res = await fetch(`/songs/big.json`);
    const albums = await res.json();
    const cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (const album of albums) {
      cardContainer.innerHTML += `
        <div data-folder="songs/${album.folder}" class="card">
          <div class="play">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"
                    stroke-linejoin="round" />
            </svg>
          </div>
          <img src="/songs/${album.folder}/cover.jpg" alt="${album.title}">
          <h2>${album.title}</h2>
          <p>${album.description}</p>
        </div>`;
    }

    // Add click listeners for albums
    Array.from(document.getElementsByClassName("card")).forEach((card) => {
      card.addEventListener("click", async () => {
        let folder = card.dataset.folder;
        songs = await getSongs(folder);
        if (songs.length > 0) playMusic(songs[0]);
      });
    });
  } catch (error) {
    console.error("❌ Error loading albums:", error);
  }
}

async function main() {
  // Load default album
  await getSongs("songs/ncs");
  playMusic(songs[0], true);

  // Display all albums
  await displayAlbums();

  // Play / Pause
  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "img/pause.svg";
    } else {
      currentSong.pause();
      play.src = "img/play.svg";
    }
  });

  // Time Update
  currentSong.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
    document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
  });

  // Seekbar
  document.querySelector(".seekbar").addEventListener("click", (e) => {
    const percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = (currentSong.duration * percent) / 100;
  });

  // Hamburger
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  });

  // Previous / Next
  previous.addEventListener("click", () => {
    const index = songs.indexOf(currentSong.src.split("/").pop());
    if (index > 0) playMusic(songs[index - 1]);
  });
  next.addEventListener("click", () => {
    const index = songs.indexOf(currentSong.src.split("/").pop());
    if (index + 1 < songs.length) playMusic(songs[index + 1]);
  });

  // Volume Control
  const volumeInput = document.querySelector(".range input");
  let lastVolume = 0.5;
  volumeInput.addEventListener("input", (e) => {
    currentSong.volume = e.target.value / 100;
    if (currentSong.volume > 0) document.querySelector(".volume>img").src = "img/volume.svg";
  });

  document.querySelector(".volume>img").addEventListener("click", (e) => {
    if (currentSong.volume > 0) {
      lastVolume = currentSong.volume;
      e.target.src = "img/mute.svg";
      currentSong.volume = 0;
      volumeInput.value = 0;
    } else {
      e.target.src = "img/volume.svg";
      currentSong.volume = lastVolume;
      volumeInput.value = lastVolume * 100;
    }
  });
}

main();
