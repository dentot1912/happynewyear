/**
 * Cute Vintage Birthday Letter - JavaScript Controller
 * Handles envelope opening sequence, confetti/sparkles, audio player with synth fallback, and responsive touches.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const envelopeScreen = document.getElementById('envelope-screen');
  const birthdayScreen = document.getElementById('birthday-screen');
  const particlesContainer = document.getElementById('particles-container');

  // Music Player Elements
  const musicPlayer = document.getElementById('musicPlayer');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const birthdayAudio = document.getElementById('birthdayAudio');

  let isPlaying = false;
  let audioContext = null;
  let synthInterval = null;
  let hasOpened = false;

  /* ==========================================================
     1. Web Audio API Cute Chiptune / Lofi Synth Fallback
     If song.mp3 is not loaded or doesn't exist, we synthesize
     Rex Orange County / Happy Birthday chords so music works!
     ========================================================== */
  function playSynthMelody() {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioContext = new AudioCtx();
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    // Melodic sequence (Warm lofi birthday melody)
    const melodyNotes = [
      { f: 261.63, d: 0.3 }, // C4
      { f: 261.63, d: 0.2 }, // C4
      { f: 293.66, d: 0.5 }, // D4
      { f: 261.63, d: 0.5 }, // C4
      { f: 349.23, d: 0.5 }, // F4
      { f: 329.63, d: 0.9 }, // E4
      
      { f: 261.63, d: 0.3 }, // C4
      { f: 261.63, d: 0.2 }, // C4
      { f: 293.66, d: 0.5 }, // D4
      { f: 261.63, d: 0.5 }, // C4
      { f: 392.00, d: 0.5 }, // G4
      { f: 349.23, d: 0.9 }, // F4
      
      { f: 261.63, d: 0.3 }, // C4
      { f: 261.63, d: 0.2 }, // C4
      { f: 523.25, d: 0.5 }, // C5
      { f: 440.00, d: 0.5 }, // A4
      { f: 349.23, d: 0.5 }, // F4
      { f: 329.63, d: 0.5 }, // E4
      { f: 293.66, d: 0.8 }, // D4
      
      { f: 466.16, d: 0.3 }, // Bb4
      { f: 466.16, d: 0.2 }, // Bb4
      { f: 440.00, d: 0.5 }, // A4
      { f: 349.23, d: 0.5 }, // F4
      { f: 392.00, d: 0.5 }, // G4
      { f: 349.23, d: 1.2 }, // F4
    ];

    let noteIndex = 0;

    function playNextNote() {
      if (!isPlaying) return;

      const note = melodyNotes[noteIndex];
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();

      // Soft warm sine/triangle wave
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, audioContext.currentTime);

      // Cute vintage envelope
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, audioContext.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + note.d);

      osc.connect(gain);
      gain.connect(audioContext.destination);

      osc.start();
      osc.stop(audioContext.currentTime + note.d);

      noteIndex = (noteIndex + 1) % melodyNotes.length;
      synthInterval = setTimeout(playNextNote, note.d * 1000 + 40);
    }

    playNextNote();
  }

  function stopSynthMelody() {
    if (synthInterval) {
      clearTimeout(synthInterval);
      synthInterval = null;
    }
  }

  /* ==========================================================
     2. Music Player Control
     ========================================================== */
  function toggleMusic(forcePlay = false) {
    if (forcePlay) {
      isPlaying = false;
    }

    if (!isPlaying) {
      // Try playing HTML5 audio first
      birthdayAudio.play().then(() => {
        setPlayerPlayingState(true);
      }).catch(() => {
        // Fallback to pleasant synthetic chords
        setPlayerPlayingState(true);
        playSynthMelody();
      });
    } else {
      birthdayAudio.pause();
      stopSynthMelody();
      setPlayerPlayingState(false);
    }
  }

  function setPlayerPlayingState(playing) {
    isPlaying = playing;
    if (playing) {
      musicPlayer.classList.add('playing');
    } else {
      musicPlayer.classList.remove('playing');
    }
  }

  playPauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMusic();
  });

  /* ==========================================================
     3. Envelope Opening Sequence (Cinematic Transition)
     ========================================================== */
  envelopeWrapper.addEventListener('click', () => {
    if (hasOpened) return;
    hasOpened = true;

    // Step 1: Segel terlepas & flap segitiga amplop membuka ke atas
    envelopeWrapper.classList.add('opening');

    // Mulai memutar musik perlahan
    setTimeout(() => {
      toggleMusic(true);
    }, 400);

    // Step 2: Kamera zoom in ke surat (Surat mendekat dan melebar menembus layar)
    setTimeout(() => {
      envelopeScreen.classList.add('envelope-screen-zooming');
    }, 850);

    // Step 3: Halaman kedua terbuka secara megah (Unfolding Paper + Stagger Elements)
    setTimeout(() => {
      envelopeScreen.classList.add('fade-out');
      birthdayScreen.classList.add('unfolding', 'active');
      
      // Hujan confetti meriah
      launchConfettiStorm();
    }, 1300);

    // Step 4: Selesaikan transisi dan bersihkan class sementara
    setTimeout(() => {
      envelopeScreen.classList.remove('active', 'fade-out', 'envelope-screen-zooming');
    }, 2400);
  });

  /* ==========================================================
     4. Confetti & Falling Hearts Particle Generator
     ========================================================== */
  const colors = ['#ea88a8', '#fbdbe5', '#ffd24d', '#f77a3b', '#fdf0b2', '#7a9c36'];
  const symbols = ['❤', '✦', '✿', '★', '•'];

  function createParticle(x, y, char = null) {
    const p = document.createElement('div');
    p.className = 'particle';

    const isSymbol = char !== null || Math.random() > 0.45;
    if (isSymbol) {
      p.innerText = char || symbols[Math.floor(Math.random() * symbols.length)];
      p.style.color = colors[Math.floor(Math.random() * colors.length)];
      p.style.fontSize = (Math.random() * 16 + 12) + 'px';
      p.style.fontFamily = 'serif';
    } else {
      const size = Math.random() * 8 + 6;
      p.style.width = size + 'px';
      p.style.height = (size * 1.4) + 'px';
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      p.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    }

    p.style.left = (x !== undefined ? x : Math.random() * window.innerWidth) + 'px';
    p.style.top = (y !== undefined ? y : -20) + 'px';
    
    const duration = Math.random() * 3 + 3.5;
    p.style.animationDuration = duration + 's';
    p.style.opacity = Math.random() * 0.7 + 0.3;

    particlesContainer.appendChild(p);

    setTimeout(() => {
      p.remove();
    }, duration * 1000);
  }

  function createBurst(originX, originY, emojis) {
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        const char = emojis[Math.floor(Math.random() * emojis.length)];
        const spreadX = originX + (Math.random() - 0.5) * 260;
        const spreadY = originY + (Math.random() - 0.5) * 180;
        createParticle(spreadX, spreadY, char);
      }, i * 35);
    }
  }

  function launchConfettiStorm() {
    let count = 0;
    const interval = setInterval(() => {
      createParticle();
      count++;
      if (count > 70) {
        clearInterval(interval);
      }
    }, 60);
  }

  // Periodic ambient gentle falling petals
  setInterval(() => {
    if (birthdayScreen.classList.contains('active')) {
      if (Math.random() > 0.4) {
        createParticle();
      }
    }
  }, 900);

  /* ==========================================================
     5. OUR LITTLE MEMORIES: ROMANTIC SCRAPBOOK CONTROLLER
     ========================================================== */

  // Data for the 15 memory Polaroids + 1 Special Memory
  const memoryPhotos = [
    {
      id: 1,
      image: 'https://i.pinimg.com/736x/f5/96/85/f59685fc66cc9631a4516dcc1d30247f.jpg',
      title: 'Our First Day Together',
      date: 'April 14, 2023',
      caption: 'Where it all quietly began.',
      desc: 'I still remember how nervous and shy we both were, smiling at every silly little thing and not wanting the day to end.',
      shortNote: 'Day One ♡',
      tapeTint: 'tape-tint-matcha'
    },
    {
      id: 2,
      image: 'https://i.pinimg.com/736x/ab/51/06/ab5106dc7ae26deae6e0660b8d412bed.jpg',
      title: 'Cozy Rainy Afternoon',
      date: 'May 22, 2023',
      caption: 'Warm tea, soft laughter, and you.',
      desc: 'Listening to the patter of raindrops on the glass while sharing warm drinks, wrapped up in cozy conversation.',
      shortNote: 'Rainy Day ☕',
      tapeTint: 'tape-tint-cream'
    },
    {
      id: 3,
      image: 'https://i.pinimg.com/736x/79/73/c7/7973c7cb762c3d439f0e20f5615baeb6.jpg',
      title: 'Quiet Late Walks',
      date: 'June 09, 2023',
      caption: 'Under the warm streetlights.',
      desc: 'Walking slowly through the quiet night, no rush, just enjoying the gentle breeze and your hand in mine.',
      shortNote: 'Night Walk ✨',
      tapeTint: 'tape-tint-berry'
    },
    {
      id: 4,
      image: 'https://i.pinimg.com/736x/f1/41/37/f1413731c112915973a0aaa149a9edda.jpg',
      title: 'Sweet Little Surprises',
      date: 'July 03, 2023',
      caption: 'Your smile is my favorite view.',
      desc: 'The genuine, sparkling excitement on your face when you saw the tiny surprise made my whole week bright.',
      shortNote: 'Little Smiles 🌸',
      tapeTint: 'tape-tint-lavender'
    },
    {
      id: 5,
      image: 'https://i.pinimg.com/736x/6c/1c/ad/6c1cad88b17f201ee74e7070268f52ae.jpg',
      title: 'Sunset by the Shore',
      date: 'July 27, 2023',
      caption: 'Golden hour looks better with you.',
      desc: 'The evening sky painted in soft shades of peach and lavender, but honestly, I could not take my eyes off you.',
      shortNote: 'Sunset Glow 🌅',
      tapeTint: 'tape-tint-cream'
    },
    {
      id: 6,
      image: 'https://i.pinimg.com/736x/36/7a/6e/367a6ecc34ea47645bc819f8723ef25f.jpg',
      title: 'Silly Photo Booth Fun',
      date: 'August 15, 2023',
      caption: 'Unfiltered smiles, genuine giggles.',
      desc: 'Four chaotic tiny frames packed with our goofy poses, bursting with uncontrollable laughter.',
      shortNote: 'Goofy Moments 📸',
      tapeTint: 'tape-tint-berry'
    },
    {
      id: 7,
      image: 'https://i.pinimg.com/736x/2c/46/c0/2c46c0a0a5b916a61512c45145df8742.jpg',
      title: 'Matcha & Berry Dates',
      date: 'September 02, 2023',
      caption: 'Sweet treats for the sweetest one.',
      desc: 'You pretending to be hesitant before taking the biggest bite of dessert, and me happily letting you have it all.',
      shortNote: 'Matcha Berry 🍰',
      tapeTint: 'tape-tint-matcha'
    },
    {
      id: 8,
      image: 'https://i.pinimg.com/736x/01/a2/d0/01a2d01b6ba59d180178d28d8600a9ba.jpg',
      title: 'The Little Everyday Talks',
      date: 'September 24, 2023',
      caption: 'A little moment, a big memory.',
      desc: 'Just sitting side by side chatting about our day. In those ordinary seconds, the whole world feels peaceful and right.',
      shortNote: 'Everyday Bliss 💭',
      tapeTint: 'tape-tint-lavender'
    },
    {
      id: 9,
      image: 'https://i.pinimg.com/736x/74/01/2b/74012bf80cf1950cc08cc45fd45d9f74.jpg',
      title: 'Stargazing Night',
      date: 'October 11, 2023',
      caption: 'I wish we could stay here forever.',
      desc: 'Counting twinkling stars in the cool night sky, secretly making wishes that all had your name in them.',
      shortNote: 'Starry Sky 🌌',
      tapeTint: 'tape-tint-cream'
    },
    {
      id: 10,
      image: 'https://i.pinimg.com/736x/6c/1c/ad/6c1cad88b17f201ee74e7070268f52ae.jpg',
      title: 'Spontaneous Adventures',
      date: 'October 30, 2023',
      caption: 'Getting lost never felt so good.',
      desc: 'Missing our exit and stumbling upon the cutest vintage corner and hidden park we never knew existed.',
      shortNote: 'Lost & Happy 🚲',
      tapeTint: 'tape-tint-berry'
    },
    {
      id: 11,
      image: 'https://i.pinimg.com/736x/f1/41/37/f1413731c112915973a0aaa149a9edda.jpg',
      title: 'Warm Hugs & Comfort',
      date: 'November 14, 2023',
      caption: 'My safest place in the world.',
      desc: 'On days when everything felt heavy and overwhelming, your embrace made all the worries melt away like magic.',
      shortNote: 'Safe Harbor 🧸',
      tapeTint: 'tape-tint-lavender'
    },
    {
      id: 12,
      image: 'https://i.pinimg.com/736x/36/7a/6e/367a6ecc34ea47645bc819f8723ef25f.jpg',
      title: 'Sharing Favorite Songs',
      date: 'December 05, 2023',
      caption: 'One earbud for me, one for you.',
      desc: 'Huddled close on a cold night, letting our favorite melodies say the gentle things words could never capture.',
      shortNote: 'Our Playlist 🎵',
      tapeTint: 'tape-tint-matcha'
    },
    {
      id: 13,
      image: 'https://i.pinimg.com/736x/2c/46/c0/2c46c0a0a5b916a61512c45145df8742.jpg',
      title: 'Cooking Messes & Laughter',
      date: 'January 19, 2024',
      caption: 'Terrible cooks, perfect memories.',
      desc: 'Flour dusted all over the counter, messy aprons, and tears of laughter over slightly burnt cookies.',
      shortNote: 'Baking Day 🍪',
      tapeTint: 'tape-tint-cream'
    },
    {
      id: 14,
      image: 'https://i.pinimg.com/736x/01/a2/d0/01a2d01b6ba59d180178d28d8600a9ba.jpg',
      title: 'Quiet Bookstore Hues',
      date: 'February 14, 2024',
      caption: 'Hidden between pages and whispers.',
      desc: 'Browsing old wooden shelves in cozy silence, slipping cute little handwritten notes inside each other\'s books.',
      shortNote: 'Book Nook 📚',
      tapeTint: 'tape-tint-berry'
    }
  ];

  // DOM Elements for Memories Section
  const memoriesSection = document.getElementById('memoriesSection');
  const scrapbookDesk = document.getElementById('scrapbookDesk');
  const polaroidScatterZone = document.getElementById('polaroidScatterZone');
  const finalMemoryPrompt = document.getElementById('finalMemoryPrompt');
  const seeSpecialMemoryBtn = document.getElementById('seeSpecialMemoryBtn');

  // Modal Viewer Elements
  const polaroidModal = document.getElementById('polaroidModal');
  const modalCard = document.getElementById('modalCard');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalPhotoImg = document.getElementById('modalPhotoImg');
  const modalPhotoDate = document.getElementById('modalPhotoDate');
  const modalPhotoCaption = document.getElementById('modalPhotoCaption');
  const modalPhotoDesc = document.getElementById('modalPhotoDesc');
  const modalPrevBtn = document.getElementById('modalPrevBtn');
  const modalNextBtn = document.getElementById('modalNextBtn');
  const modalCounterIndicator = document.getElementById('modalCounterIndicator');

  // Special Memory Modal Elements
  const specialMemoryModal = document.getElementById('specialMemoryModal');
  const specialCloseBtn = document.getElementById('specialCloseBtn');
  const specialDoneBtn = document.getElementById('specialDoneBtn');

  let activePhotoIndex = 0;
  let highestZIndex = 30;
  const visitedPhotos = new Set();
  let hasScatteredOpening = false;

  // Aesthetic Scatter Coordinates Preset (Desktop / Tablet)
  const desktopScatterPreset = [
    { left: 7,  top: 5,  rot: -7, width: 185, z: 2 },
    { left: 30, top: 4,  rot: 6,  width: 195, z: 4 },
    { left: 54, top: 6,  rot: -5, width: 180, z: 1 },
    { left: 77, top: 5,  rot: 8,  width: 190, z: 3 },
    { left: 16, top: 27, rot: 7,  width: 190, z: 6 },
    { left: 40, top: 25, rot: -8, width: 205, z: 8 },
    { left: 65, top: 28, rot: 5,  width: 185, z: 5 },
    { left: 5,  top: 49, rot: -6, width: 195, z: 9 },
    { left: 28, top: 47, rot: 8,  width: 185, z: 10 },
    { left: 52, top: 50, rot: -4, width: 200, z: 12 },
    { left: 76, top: 48, rot: 7,  width: 180, z: 11 },
    { left: 12, top: 71, rot: 9,  width: 190, z: 13 },
    { left: 35, top: 69, rot: -6, width: 200, z: 15 },
    { left: 58, top: 72, rot: 5,  width: 185, z: 14 },
    { left: 78, top: 70, rot: -8, width: 190, z: 16 }
  ];

  // Mobile Scatter Coordinates Preset (Two staggered organic columns down the taller desk)
  const mobileScatterPreset = [
    { left: 5,  top: 2,  rot: -6, width: 155, z: 1 },
    { left: 52, top: 6,  rot: 5,  width: 160, z: 2 },
    { left: 8,  top: 15, rot: 7,  width: 150, z: 3 },
    { left: 50, top: 19, rot: -5, width: 160, z: 4 },
    { left: 5,  top: 28, rot: -4, width: 155, z: 5 },
    { left: 48, top: 32, rot: 8,  width: 150, z: 6 },
    { left: 7,  top: 41, rot: 6,  width: 160, z: 7 },
    { left: 52, top: 45, rot: -7, width: 155, z: 8 },
    { left: 6,  top: 54, rot: -5, width: 150, z: 9 },
    { left: 50, top: 58, rot: 6,  width: 160, z: 10 },
    { left: 8,  top: 67, rot: 7,  width: 155, z: 11 },
    { left: 48, top: 71, rot: -6, width: 150, z: 12 },
    { left: 5,  top: 80, rot: -4, width: 160, z: 13 },
    { left: 52, top: 84, rot: 5,  width: 155, z: 14 },
    { left: 25, top: 92, rot: -2, width: 165, z: 15 }
  ];

  // Helper to determine active preset
  function getScatterPreset() {
    return window.innerWidth <= 600 ? mobileScatterPreset : desktopScatterPreset;
  }

  // Mini Heart Burst Effect on Click
  function triggerHeartBurst(clientX, clientY) {
    const emojis = ['💖', '💕', '💗', '🌸', '✨', '♡'];
    for (let i = 0; i < 8; i++) {
      const heart = document.createElement('div');
      heart.className = 'memory-heart-burst';
      heart.innerText = emojis[Math.floor(Math.random() * emojis.length)];

      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
      const dist = 50 + Math.random() * 45;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 20;
      const rot = (Math.random() - 0.5) * 60;

      heart.style.left = clientX + 'px';
      heart.style.top = clientY + 'px';
      heart.style.setProperty('--dx', `${dx}px`);
      heart.style.setProperty('--dy', `${dy}px`);
      heart.style.setProperty('--rot', `${rot}deg`);
      heart.style.fontSize = (15 + Math.random() * 8) + 'px';

      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 900);
    }
  }

  // Render 15 Polaroids into Scatter Zone
  function initPolaroidScrapbook() {
    if (!polaroidScatterZone) return;

    polaroidScatterZone.innerHTML = '';
    const preset = getScatterPreset();

    memoryPhotos.forEach((item, index) => {
      const pos = preset[index] || preset[0];
      const card = document.createElement('div');
      card.className = 'polaroid-card scatter-origin';
      card.dataset.index = index;

      card.style.left = `${pos.left}%`;
      card.style.top = `${pos.top}%`;
      card.style.width = `${pos.width}px`;
      card.style.zIndex = pos.z;
      card.style.setProperty('--active-rot', `${pos.rot}deg`);
      card.style.transform = `rotate(${pos.rot}deg)`;

      card.innerHTML = `
        <div class="polaroid-pin-tape ${item.tapeTint}"></div>
        <div class="polaroid-img-wrapper">
          <img src="${item.image}" alt="${item.title}" loading="lazy" />
        </div>
        `;

      // Attach Drag and Click Interaction
      attachPolaroidInteractions(card, index);

      polaroidScatterZone.appendChild(card);
    });
  }

  // Opening Animation: Entrance triggered by Intersection Observer + Scroll Fallback
  function setupScrapbookObserver() {
    if (!memoriesSection) return;

    const scrollWrapper = document.querySelector('.letter-scroll-wrapper');

    // 1. Intersection Observer with scrollWrapper / viewport
    try {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !hasScatteredOpening) {
            hasScatteredOpening = true;
            triggerOpeningScatter();
            observer.unobserve(memoriesSection);
          }
        });
      }, {
        root: scrollWrapper || null,
        threshold: 0.1
      });

      observer.observe(memoriesSection);
    } catch (err) {
      console.warn("IntersectionObserver fallback:", err);
    }

    // 2. Passive scroll listener as 100% resilient fallback
    if (scrollWrapper) {
      const checkScatterOnScroll = () => {
        if (!hasScatteredOpening) {
          const rect = memoriesSection.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.9) {
            hasScatteredOpening = true;
            triggerOpeningScatter();
            scrollWrapper.removeEventListener('scroll', checkScatterOnScroll);
          }
        }
      };
      scrollWrapper.addEventListener('scroll', checkScatterOnScroll, { passive: true });
    }
  }

  function triggerOpeningScatter() {
    const cards = polaroidScatterZone.querySelectorAll('.polaroid-card');
    cards.forEach((card, idx) => {
      // Staggered reveal: first appears from center, spreading outward like someone placing photos
      setTimeout(() => {
        card.classList.remove('scatter-origin');
      }, 150 + idx * 75);
    });
  }

  // Drag and Drop + Click Handler for each Polaroid
  function attachPolaroidInteractions(card, index) {
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    let isDragging = false;
    let hasMoved = false;

    function onPointerDown(clientX, clientY, e) {
      if (e.button && e.button !== 0) return; // Only left mouse button

      const deskRect = scrapbookDesk.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();

      startX = clientX;
      startY = clientY;
      initialLeft = cardRect.left - deskRect.left;
      initialTop = cardRect.top - deskRect.top;
      hasMoved = false;
      isDragging = false;

      // Bring clicked card to top z-index
      highestZIndex += 1;
      card.style.zIndex = highestZIndex;

      window.addEventListener('mousemove', onPointerMove);
      window.addEventListener('mouseup', onPointerUp);
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('touchend', onTouchEnd);
    }

    function onPointerMoveHandler(clientX, clientY) {
      const deltaX = clientX - startX;
      const deltaY = clientY - startY;

      if (!hasMoved && Math.hypot(deltaX, deltaY) > 6) {
        hasMoved = true;
        isDragging = true;
        card.classList.add('is-dragging');
      }

      if (isDragging) {
        const deskRect = scrapbookDesk.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();

        let newLeft = initialLeft + deltaX;
        let newTop = initialTop + deltaY;

        // Boundaries within scrapbook desk
        const maxLeft = deskRect.width - cardRect.width;
        const maxTop = deskRect.height - cardRect.height;
        newLeft = Math.max(0, Math.min(newLeft, maxLeft));
        newTop = Math.max(0, Math.min(newTop, maxTop));

        card.style.left = `${newLeft}px`;
        card.style.top = `${newTop}px`;
      }
    }

    function onPointerUpHandler(clientX, clientY) {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);

      if (isDragging) {
        card.classList.remove('is-dragging');
        isDragging = false;
      }

      // If no significant drag occurred, treat it as a click to open modal!
      if (!hasMoved) {
        triggerHeartBurst(clientX, clientY);
        openPolaroidModal(index);
      }
    }

    const onPointerMove = (e) => onPointerMoveHandler(e.clientX, e.clientY);
    const onPointerUp = (e) => onPointerUpHandler(e.clientX, e.clientY);

    const onTouchMove = (e) => {
      if (e.touches.length === 1) {
        onPointerMoveHandler(e.touches[0].clientX, e.touches[0].clientY);
        if (isDragging) {
          e.preventDefault(); // Prevent page scroll while dragging a photo
        }
      }
    };

    const onTouchEnd = (e) => {
      const touch = e.changedTouches[0];
      onPointerUpHandler(touch.clientX, touch.clientY);
    };

    card.addEventListener('mousedown', (e) => {
      onPointerDown(e.clientX, e.clientY, e);
    });

    card.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        onPointerDown(e.touches[0].clientX, e.touches[0].clientY, e);
      }
    }, { passive: true });
  }

  // Parallax Tilt on Scrapbook Desk Mousemove
  function setupDeskParallax() {
    if (!scrapbookDesk) return;

    scrapbookDesk.addEventListener('mousemove', (e) => {
      const rect = scrapbookDesk.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;

      const decors = scrapbookDesk.querySelectorAll('.desk-decor');
      decors.forEach((decor, idx) => {
        const factor = (idx % 3 + 1) * 7;
        decor.style.transform = `translate(${relX * factor}px, ${relY * factor}px)`;
      });
    });

    scrapbookDesk.addEventListener('mouseleave', () => {
      const decors = scrapbookDesk.querySelectorAll('.desk-decor');
      decors.forEach(decor => {
        decor.style.transform = '';
      });
    });
  }

  // Open Cinematic Polaroid Modal Viewer
  function openPolaroidModal(index) {
    if (!polaroidModal) return;

    activePhotoIndex = index;
    const photo = memoryPhotos[index];

    // Mark as visited
    visitedPhotos.add(index);
    checkVisitedStatus();

    // Subtle smooth photo fade
    modalPhotoImg.style.transform = 'scale(0.97)';
    setTimeout(() => {
      modalPhotoImg.src = photo.image;
      modalPhotoDate.innerText = photo.date;
      modalPhotoCaption.innerText = photo.caption;
      modalPhotoDesc.innerText = photo.desc;
      modalCounterIndicator.innerText = `Photo ${index + 1} of 15`;
      modalPhotoImg.style.opacity = '1';
      modalPhotoImg.style.transform = 'scale(1)';
    }, 120);

    polaroidModal.classList.add('active');
    const scrollWrapper = document.querySelector('.letter-scroll-wrapper');
    if (scrollWrapper) scrollWrapper.style.overflow = 'hidden';
  }

  function closePolaroidModal() {
    if (polaroidModal) {
      polaroidModal.classList.remove('active');
      const scrollWrapper = document.querySelector('.letter-scroll-wrapper');
      if (scrollWrapper) scrollWrapper.style.overflow = 'auto';
    }
  }

  function navigateModal(direction) {
    activePhotoIndex = (activePhotoIndex + direction + memoryPhotos.length) % memoryPhotos.length;
    openPolaroidModal(activePhotoIndex);
  }

  // Check if visitor has explored photos to unlock final memory prompt
  function checkVisitedStatus() {
    if (visitedPhotos.size >= 5 && finalMemoryPrompt) {
      finalMemoryPrompt.classList.add('unlocked');
      const hint = finalMemoryPrompt.querySelector('.final-prompt-hint');
      if (hint && visitedPhotos.size >= 12) {
        hint.innerText = "✨ You've unlocked the special memory waiting for you ♡";
      }
    }
  }

  // Modal Event Listeners
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closePolaroidModal);
  }

  if (modalPrevBtn) {
    modalPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateModal(-1);
    });
  }

  if (modalNextBtn) {
    modalNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateModal(1);
    });
  }

  // Close when clicking modal backdrop
  if (polaroidModal) {
    polaroidModal.addEventListener('click', (e) => {
      if (e.target === polaroidModal) {
        closePolaroidModal();
      }
    });
  }

  // Mobile Touch Swipe on Modal Card
  let touchStartX = 0;
  let touchStartY = 0;

  if (modalCard) {
    modalCard.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    modalCard.addEventListener('touchend', (e) => {
      if (e.changedTouches.length === 1) {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        const deltaY = e.changedTouches[0].clientY - touchStartY;

        // Horizontal swipe gesture check
        if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
          if (deltaX < 0) {
            navigateModal(1); // Swipe left -> Next
          } else {
            navigateModal(-1); // Swipe right -> Previous
          }
        }
      }
    }, { passive: true });
  }

  // Keyboard navigation for modal
  window.addEventListener('keydown', (e) => {
    if (polaroidModal && polaroidModal.classList.contains('active')) {
      if (e.key === 'Escape') closePolaroidModal();
      else if (e.key === 'ArrowRight') navigateModal(1);
      else if (e.key === 'ArrowLeft') navigateModal(-1);
    } else if (specialMemoryModal && specialMemoryModal.classList.contains('active')) {
      if (e.key === 'Escape') closeSpecialModal();
    }
  });

  // Final Special Memory Modal Controller
  function openSpecialModal() {
    if (specialMemoryModal) {
      specialMemoryModal.classList.add('active');
      const scrollWrapper = document.querySelector('.letter-scroll-wrapper');
      if (scrollWrapper) scrollWrapper.style.overflow = 'hidden';
    }
  }

  function closeSpecialModal() {
    if (specialMemoryModal) {
      specialMemoryModal.classList.remove('active');
      const scrollWrapper = document.querySelector('.letter-scroll-wrapper');
      if (scrollWrapper) scrollWrapper.style.overflow = 'auto';
    }
  }

  if (seeSpecialMemoryBtn) {
    seeSpecialMemoryBtn.addEventListener('click', (e) => {
      const rect = seeSpecialMemoryBtn.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      createBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['💖', '💕', '🌸', '✨']);
      openSpecialModal();
    });
  }

  if (specialCloseBtn) {
    specialCloseBtn.addEventListener('click', closeSpecialModal);
  }

  if (specialDoneBtn) {
    specialDoneBtn.addEventListener('click', () => {
      const rect = specialDoneBtn.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      createBurst(window.innerWidth / 2, window.innerHeight / 2, ['💖', '💕', '🌸', '✨', '💐']);
      closeSpecialModal();
    });
  }

  if (specialMemoryModal) {
    specialMemoryModal.addEventListener('click', (e) => {
      if (e.target === specialMemoryModal) {
        closeSpecialModal();
      }
    });
  }

  // Handle window resize dynamically adjusting coordinates if needed
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!isDraggingAnyCard()) {
        const preset = getScatterPreset();
        const cards = polaroidScatterZone.querySelectorAll('.polaroid-card');
        cards.forEach((card, idx) => {
          const pos = preset[idx] || preset[0];
          card.style.left = `${pos.left}%`;
          card.style.top = `${pos.top}%`;
          card.style.width = `${pos.width}px`;
        });
      }
    }, 250);
  });

  function isDraggingAnyCard() {
    return document.querySelector('.polaroid-card.is-dragging') !== null;
  }

  // Initialize Scrapbook
  initPolaroidScrapbook();
  setupScrapbookObserver();
  setupDeskParallax();
});
