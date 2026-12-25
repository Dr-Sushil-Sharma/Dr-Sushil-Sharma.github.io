/* =========================================
   PASSWORD GATE LOGIC (SHA-256)
   ========================================= */
const PERSONAL_PASSWORD_HASH = "2f97696c28c2d1d0b7b7142b88d83a6aa893d2b91572315a3a9f73fdb49b3529";
let carouselInitialized = false;

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function showLoginError() {
  const errorMsg = document.getElementById("errorMsg");
  errorMsg.style.display = "block";
  const box = document.querySelector(".login-box");
  box.style.transform = "translateX(10px)";
  setTimeout(() => (box.style.transform = "translateX(-10px)"), 100);
  setTimeout(() => (box.style.transform = "translateX(0)"), 200);
}

async function verifyPassword() {
  const input = document.getElementById("passwordInput");
  const password = input.value.trim();

  if (!window.crypto || !window.crypto.subtle) {
    showLoginError();
    return;
  }

  try {
    const enteredHash = await sha256Hex(password);
    if (enteredHash === PERSONAL_PASSWORD_HASH) {
      document.getElementById("login-overlay").style.display = "none";
      document.getElementById("protected-content").style.display = "block";
      initCarousel();
    } else {
      showLoginError();
    }
  } catch (err) {
    showLoginError();
  }
}

function togglePasswordVisibility() {
  const input = document.getElementById("passwordInput");
  const icon = document.getElementById("eyeIcon");
  if (input.type === "password") {
    input.type = "text";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    input.type = "password";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
}

/* =========================================
   3D CAROUSEL LOGIC
   ========================================= */
var radius = 550;
var autoRotate = true;
var rotateSpeed = -60;
var imgWidth = 300;
var imgHeight = 420;

function initCarousel() {
  if (carouselInitialized) return;
  carouselInitialized = true;

  var odrag = document.getElementById("drag-container");
  var ospin = document.getElementById("spin-container");
  var aImg = ospin.getElementsByTagName("img");
  var aEle = [...aImg];

  // Defer image loading until unlocked
  aEle.forEach(function (img) {
    if (!img.getAttribute("src") && img.dataset.src) {
      img.setAttribute("src", img.dataset.src);
    }
  });

  // Apply sizes
  ospin.style.width = imgWidth + "px";
  ospin.style.height = imgHeight + "px";

  var ground = document.getElementById("ground");
  ground.style.width = radius * 3 + "px";
  ground.style.height = radius * 3 + "px";

  function init(delayTime) {
    for (var i = 0; i < aEle.length; i++) {
      aEle[i].style.transform =
        "rotateY(" + i * (360 / aEle.length) + "deg) translateZ(" + radius + "px)";
      aEle[i].style.transition = "transform 1s";
      aEle[i].style.transitionDelay = delayTime || (aEle.length - i) / 4 + "s";
    }
  }

  function applyTranform(obj) {
    if (tY > 180) tY = 180;
    if (tY < 0) tY = 0;
    obj.style.transform = "rotateX(" + -tY + "deg) rotateY(" + tX + "deg)";
  }

  function playSpin(yes) {
    ospin.style.animationPlayState = yes ? "running" : "paused";
  }

  var desX = 0,
    desY = 0,
    tX = 0,
    tY = 0;

  // Auto Spin Logic
  if (autoRotate) {
    var animationName = rotateSpeed > 0 ? "spin" : "spinRevert";
    ospin.style.animation = `${animationName} ${Math.abs(rotateSpeed)}s infinite linear`;
  }

  // Mouse/Touch Drag Logic (scoped to carousel container)
  odrag.onpointerdown = function (e) {
    clearInterval(odrag.timer);
    e = e || window.event;
    var sX = e.clientX,
      sY = e.clientY;

    document.onpointermove = function (e) {
      e = e || window.event;
      var nX = e.clientX,
        nY = e.clientY;
      desX = nX - sX;
      desY = nY - sY;
      tX += desX * 0.1;
      tY += desY * 0.1;
      applyTranform(odrag);
      sX = nX;
      sY = nY;
    };

    document.onpointerup = function () {
      odrag.timer = setInterval(function () {
        desX *= 0.95;
        desY *= 0.95;
        tX += desX * 0.1;
        tY += desY * 0.1;
        applyTranform(odrag);
        playSpin(false);
        if (Math.abs(desX) < 0.5 && Math.abs(desY) < 0.5) {
          clearInterval(odrag.timer);
          playSpin(true);
        }
      }, 17);
      document.onpointermove = document.onpointerup = null;
    };
  };

  // Zoom / Scroll logic (scoped to carousel container)
  odrag.addEventListener(
    "wheel",
    function (e) {
      e.preventDefault();
      radius += e.deltaY * -0.5;
      init(1);
    },
    { passive: false }
  );

  setTimeout(init, 100);
}

/* =========================================
   LIGHTBOX LOGIC
   ========================================= */
function openFocus(src) {
  document.getElementById("focusImg").src = src;
  document.getElementById("focusModal").style.display = "flex";
}

function closeFocus() {
  document.getElementById("focusModal").style.display = "none";
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeFocus();
});
