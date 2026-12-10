/**
 * Studio-Grade 3D WebGL + Preloader + Magnetic Cursor + Lenis + GSAP Motion
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ==========================================================================
  // 1. CINEMATIC PRELOADER CURTAIN + HERO INTRO TIMELINE
  // ==========================================================================
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');
  const preloaderCount = document.getElementById('preloaderCount');

  function playHeroIntro() {
    if (typeof gsap === 'undefined' || prefersReducedMotion) return;
    const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    heroTl
      .from('.hero-eyebrow', { y: 20, opacity: 0, duration: 0.7 })
      .from('.line-inner', { yPercent: 115, duration: 0.95, stagger: 0.12 }, '-=0.45')
      .from('.hero-lead', { y: 22, opacity: 0, duration: 0.75 }, '-=0.55')
      .from('.hero-actions > a', { y: 18, opacity: 0, duration: 0.7, stagger: 0.1 }, '-=0.55')
      .from('.hero-metrics', { y: 16, opacity: 0, duration: 0.7 }, '-=0.55')
      .from('.hero-portrait-card', {
        y: 50,
        rotationX: 16,
        rotationY: -14,
        scale: 0.9,
        opacity: 0,
        duration: 1.1,
      }, '-=0.85');
  }

  if (preloader && typeof gsap !== 'undefined' && !prefersReducedMotion) {
    const loader = { progress: 0 };
    gsap.to(loader, {
      progress: 100,
      duration: 0.95,
      ease: 'power2.inOut',
      onUpdate: () => {
        const val = Math.round(loader.progress);
        if (preloaderBar) preloaderBar.style.width = `${val}%`;
        if (preloaderCount) preloaderCount.textContent = `${String(val).padStart(2, '0')}%`;
      },
      onComplete: () => {
        gsap.to(preloader, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.75,
          ease: 'power4.inOut',
          onComplete: () => {
            preloader.style.display = 'none';
            document.body.classList.remove('is-loading');
            playHeroIntro();
          },
        });
      },
    });
  } else {
    if (preloader) preloader.style.display = 'none';
    document.body.classList.remove('is-loading');
    playHeroIntro();
  }

  // ==========================================================================
  // 2. CUSTOM MAGNETIC CURSOR & INTERACTIVE MAGNETIC BUTTONS
  // ==========================================================================
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const cursorLabel = document.getElementById('cursorLabel');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (isFinePointer && cursorDot && cursorRing && !prefersReducedMotion) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }, { passive: true });

    function renderCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    document.querySelectorAll('a, button, [data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => {
        const label = el.getAttribute('data-cursor');
        if (label && cursorLabel) {
          cursorLabel.textContent = label;
          cursorRing.classList.add('has-label');
        } else {
          cursorRing.classList.add('is-hover');
        }
      });
      el.addEventListener('pointerleave', () => {
        cursorRing.classList.remove('is-hover', 'has-label');
        if (cursorLabel) cursorLabel.textContent = '';
      });
    });

    // Magnetic Pull Effect
    document.querySelectorAll('.magnetic').forEach((el) => {
      const strength = parseFloat(el.getAttribute('data-strength')) || 0.25;
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        if (typeof gsap !== 'undefined') {
          gsap.to(el, { x: dx, y: dy, duration: 0.35, ease: 'power3.out' });
        }
      });
      el.addEventListener('pointerleave', () => {
        if (typeof gsap !== 'undefined') {
          gsap.to(el, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.4)' });
        }
      });
    });
  }

  // ==========================================================================
  // 3. LENIS SILKY-SMOOTH SCROLL + GSAP TICKER SYNC
  // ==========================================================================
  let lenis = null;
  let scrollVelocity = 0;

  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', (e) => {
      scrollVelocity = e.velocity || 0;
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.update();
      }
      updateScrollUI(e.progress || 0);
    });

    if (typeof gsap !== 'undefined') {
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  } else {
    window.addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      updateScrollUI(max > 0 ? window.scrollY / max : 0);
    }, { passive: true });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      const targetEl = targetId && document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -28, duration: 1.45 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  const progressBar = document.getElementById('scrollProgress');
  const floatingNav = document.getElementById('floatingNav');

  function updateScrollUI(progress) {
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
    }
    if (floatingNav) {
      floatingNav.classList.toggle('is-scrolled', window.scrollY > 40);
    }
  }

  // ==========================================================================
  // 4. THREE.JS STUDIO-LIT IRIDESCENT GLASS 3D SCULPTURE + ORBITAL GYROSCOPE
  // ==========================================================================
  const canvas = document.getElementById('webgl-canvas');
  if (canvas && typeof THREE !== 'undefined') {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 10);

    // Studio Multi-Point Lighting
    scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x120b21, 0.75));

    const keyLight = new THREE.DirectionalLight(0x2bcea7, 3.2);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 2.8);
    rimLight.position.set(-6, -4, 4);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0xfb7185, 4.5, 24);
    accentPoint.position.set(0, 4, 3);
    scene.add(accentPoint);

    // Centerpiece 3D Sculpture: Iridescent Sculpted TorusKnot + Dual Precision Rings
    const sculpture = new THREE.Group();
    sculpture.position.set(2.3, 0.05, 0);
    scene.add(sculpture);

    const knotGeo = new THREE.TorusKnotGeometry(1.15, 0.34, 180, 32, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b1033,
      metalness: 0.45,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 1.0,
      iridescenceIOR: 1.4,
      iridescenceThicknessRange: [120, 480],
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    sculpture.add(knotMesh);

    const wireKnotGeo = new THREE.TorusKnotGeometry(1.22, 0.36, 90, 16, 2, 3);
    const wireKnotMat = new THREE.MeshBasicMaterial({
      color: 0x2bcea7,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const wireKnotMesh = new THREE.Mesh(wireKnotGeo, wireKnotMat);
    sculpture.add(wireKnotMesh);

    // Precision Gyroscope Rings
    const gyroRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.018, 16, 120),
      new THREE.MeshBasicMaterial({ color: 0x2bcea7, transparent: true, opacity: 0.42 })
    );
    gyroRing1.rotation.x = Math.PI / 2.7;
    sculpture.add(gyroRing1);

    const gyroRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.7, 0.014, 16, 120),
      new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.35 })
    );
    gyroRing2.rotation.y = Math.PI / 3;
    sculpture.add(gyroRing2);

    // Subtle Floating Micro-Prisms
    const prismGroup = new THREE.Group();
    scene.add(prismGroup);
    const prismGeo = new THREE.OctahedronGeometry(0.11, 0);
    const prismColors = [0x2bcea7, 0x8b5cf6, 0xf4f1ea];
    const prisms = [];

    for (let i = 0; i < 32; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: prismColors[i % prismColors.length],
        metalness: 0.6,
        roughness: 0.2,
        emissive: prismColors[i % prismColors.length],
        emissiveIntensity: 0.22,
      });
      const mesh = new THREE.Mesh(prismGeo, mat);
      const radius = 3.4 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 11;
      mesh.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius - 3.5);
      mesh.userData = { speed: 0.25 + Math.random() * 0.55, phase: Math.random() * Math.PI * 2, baseY: y };
      prismGroup.add(mesh);
      prisms.push(mesh);
    }

    // Soft Depth Starfield
    const particleCount = 460;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 26;
      posArray[i + 1] = (Math.random() - 0.5) * 22;
      posArray[i + 2] = (Math.random() - 0.5) * 18 - 3;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({ size: 0.032, color: 0x2bcea7, transparent: true, opacity: 0.5 })
    );
    scene.add(particles);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    window.addEventListener('pointermove', (e) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    const clock = new THREE.Clock();
    function animateWebGL() {
      requestAnimationFrame(animateWebGL);
      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / maxScroll;

      // S-curve spatial travel through scroll
      const desktop = window.innerWidth > 900;
      const targetX = desktop ? Math.cos(scrollRatio * Math.PI * 1.6) * 2.5 : 0;
      const targetY = Math.sin(scrollRatio * Math.PI * 2.2) * 0.65;
      const targetZ = -scrollRatio * 2.6;

      sculpture.position.x += (targetX + pointer.x * 0.45 - sculpture.position.x) * 0.055;
      sculpture.position.y += (targetY + pointer.y * 0.35 - sculpture.position.y) * 0.055;
      sculpture.position.z += (targetZ - sculpture.position.z) * 0.055;

      knotMesh.rotation.y = elapsed * 0.22 + scrollRatio * Math.PI * 3.2;
      knotMesh.rotation.x = elapsed * 0.14 + pointer.y * 0.45;
      wireKnotMesh.rotation.copy(knotMesh.rotation);

      gyroRing1.rotation.z = elapsed * 0.32 + scrollRatio * 4;
      gyroRing2.rotation.x = elapsed * 0.25 - scrollRatio * 3.5;

      prisms.forEach((p) => {
        const d = p.userData;
        p.position.y = d.baseY + Math.sin(elapsed * d.speed + d.phase) * 0.4;
        p.rotation.x += 0.008 * d.speed;
        p.rotation.y += 0.01 * d.speed;
      });
      prismGroup.rotation.y = scrollRatio * Math.PI * 0.9 + pointer.x * 0.14;

      particles.rotation.y = elapsed * 0.018 + scrollRatio * 0.45;
      camera.position.x += (pointer.x * 0.35 - camera.position.x) * 0.04;
      camera.position.y += (pointer.y * 0.25 - camera.position.y) * 0.04;
      camera.position.z += (10 - scrollRatio * 1.4 - camera.position.z) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }

    if (!prefersReducedMotion) {
      animateWebGL();
    } else {
      renderer.render(scene, camera);
    }
  }

  // ==========================================================================
  // 5. GSAP + SCROLLTRIGGER CHOREOGRAPHY (PINNED + SCRUBBED + PARALLAX)
  // ==========================================================================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // Velocity-Reactive Smooth Marquee
    const marqueeTrack = document.getElementById('marqueeTrack');
    if (marqueeTrack) {
      let marqueePos = 0;
      const baseSpeed = 0.85;
      gsap.ticker.add(() => {
        const boost = Math.min(9, Math.abs(scrollVelocity) * 0.28);
        marqueePos -= baseSpeed + boost;
        const halfWidth = marqueeTrack.scrollWidth / 2;
        if (halfWidth > 0 && Math.abs(marqueePos) >= halfWidth) {
          marqueePos += halfWidth;
        }
        gsap.set(marqueeTrack, { x: marqueePos });
      });
    }

    // Section Headers Reveal
    gsap.utils.toArray('.reveal-split').forEach((heading) => {
      gsap.from(heading, {
        y: 38,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: heading, start: 'top 86%', once: true },
      });
    });

    // Section 2: Desktop Pinned 3D Stage vs Mobile Smooth Scrub
    const mm = gsap.matchMedia();

    mm.add('(min-width: 901px)', () => {
      const storyTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#story',
          start: 'top top+=40',
          end: '+=110%',
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
        },
      });

      storyTl
        .fromTo('.stage-card[data-stage-index="0"]',
          { y: 120, z: -220, rotationX: 28, rotationY: 26, scale: 0.82, opacity: 0.15 },
          { y: 0, z: 0, rotationX: 0, rotationY: 0, scale: 1, opacity: 1, duration: 1 }, 0)
        .fromTo('.stage-card[data-stage-index="1"]',
          { y: 170, z: -280, rotationX: 30, scale: 0.8, opacity: 0.1 },
          { y: -26, z: 40, rotationX: 0, scale: 1.03, opacity: 1, duration: 1 }, 0.15)
        .fromTo('.stage-card[data-stage-index="2"]',
          { y: 120, z: -220, rotationX: 28, rotationY: -26, scale: 0.82, opacity: 0.15 },
          { y: 0, z: 0, rotationX: 0, rotationY: 0, scale: 1, opacity: 1, duration: 1 }, 0.3)
        .to('.stage-card[data-stage-index="0"]', { y: -28, rotationY: -6, duration: 0.6 }, 1.2)
        .to('.stage-card[data-stage-index="2"]', { y: -28, rotationY: 6, duration: 0.6 }, 1.2);
    });

    mm.add('(max-width: 900px)', () => {
      gsap.utils.toArray('.stage-card').forEach((card) => {
        gsap.from(card, {
          y: 65,
          rotationX: 18,
          scale: 0.9,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 85%', once: true },
        });
      });
    });

    // Section 3: Editorial Bento Gallery Cascade + Inner Image Parallax
    gsap.from('.gallery-card', {
      y: 70,
      rotationX: 22,
      scale: 0.9,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      stagger: { amount: 0.55, from: 'start' },
      scrollTrigger: { trigger: '#galleryGrid', start: 'top 82%', once: true },
    });

    gsap.utils.toArray('.parallax-img').forEach((img) => {
      gsap.fromTo(img,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.gallery-card'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    // Section 4: Contact Portal Smooth 3D Rise
    gsap.from('.card-container', {
      y: 65,
      rotationX: 12,
      scale: 0.94,
      opacity: 0,
      duration: 1.0,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#contact', start: 'top 82%', once: true },
    });
  }

  // ==========================================================================
  // 6. INTERACTIVE 3D CURSOR TILT & SPECULAR GLARE
  // ==========================================================================
  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const maxTilt = parseFloat(card.getAttribute('data-tilt-max')) || 12;
      const glare = card.querySelector('.card-glare');

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;

        const rotateY = (relX - 0.5) * maxTilt * 2;
        const rotateX = -(relY - 0.5) * maxTilt * 2;

        card.style.transform = `perspective(1150px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

        if (glare) {
          const glareX = (relX * 100).toFixed(1);
          const glareY = (relY * 100).toFixed(1);
          glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.24) 0%, rgba(43, 206, 167, 0.08) 38%, transparent 72%)`;
        }
      });

      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
        card.style.transform = 'perspective(1150px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        setTimeout(() => { card.style.transition = ''; }, 500);
      });
    });
  }

  // ==========================================================================
  // 7. STUDIO 3D PHOTO LIGHTBOX WITH PREV/NEXT & KEYBOARD NAVIGATION
  // ==========================================================================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const galleryItems = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  let activeIndex = 0;

  function showLightboxItem(index) {
    if (!galleryItems.length || !lightboxImg) return;
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const el = galleryItems[activeIndex];
    lightboxImg.src = el.getAttribute('data-lightbox-src');
    const title = el.getAttribute('data-lightbox-title') || '';
    lightboxImg.alt = title;
    if (lightboxCaption) lightboxCaption.textContent = title;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    showLightboxItem(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx));
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightboxItem(activeIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showLightboxItem(activeIndex + 1));
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightboxItem(activeIndex - 1);
    if (e.key === 'ArrowRight') showLightboxItem(activeIndex + 1);
  });
});
