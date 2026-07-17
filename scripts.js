// ========== FORCE SCROLL TO TOP ON RELOAD ==========
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// ========== PRELOADER ==========
window.addEventListener('load', () => {
    // Ensure we are exactly at the top when the page fully loads
    window.scrollTo(0, 0);
    
    const preloader = document.getElementById('preloader');
    if (preloader) {
        // Wait 1.5 seconds so the cinematic animation plays, then slide up
        setTimeout(() => {
            preloader.classList.add('slide-up');
            // Remove from DOM after transition completes to free up memory
            setTimeout(() => {
                preloader.remove();
            }, 800);
        }, 1500);
    }
});

// ========== INTERACTIVE GRID SPOTLIGHT ==========
const grid = document.getElementById('interactiveGrid');
if (grid) {
  document.addEventListener('mousemove', (e) => {
    const x = e.clientX;
    const y = e.clientY;
    grid.style.setProperty('--mouse-x', `${x}px`);
    grid.style.setProperty('--mouse-y', `${y}px`);
  });
}

// ========== PORTFOLIO INFINITE DRAG SLIDER ==========
const sliders = document.querySelectorAll('.portfolio-slider');
sliders.forEach(slider => {
    const track = slider.querySelector('.portfolio-track');
    if (!track) return;
    const isReverse = track.classList.contains('reverse-track');
    
    let isDown = false;
    let startX;
    let scrollLeft;
    let animationId;
    let speed = 1.2; 
    
    function autoScroll() {
        if (!isDown) {
            if (isReverse) {
                slider.scrollLeft -= speed;
                if (slider.scrollLeft <= 0) {
                    slider.scrollLeft = track.scrollWidth / 2;
                }
            } else {
                slider.scrollLeft += speed;
                if (slider.scrollLeft >= track.scrollWidth / 2) {
                    slider.scrollLeft = 0;
                }
            }
        }
        animationId = requestAnimationFrame(autoScroll);
    }

    window.addEventListener('load', () => {
        if (isReverse) {
            slider.scrollLeft = track.scrollWidth / 2;
        }
        autoScroll();
    });

    slider.addEventListener('mouseenter', () => { cancelAnimationFrame(animationId); });
    slider.addEventListener('mouseleave', () => { isDown = false; slider.classList.remove('active'); autoScroll(); });

    slider.addEventListener('mousedown', (e) => {
        isDown = true;
        slider.classList.add('active');
        startX = e.pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
        cancelAnimationFrame(animationId);
    });

    slider.addEventListener('mouseup', () => {
        isDown = false;
        slider.classList.remove('active');
        autoScroll();
    });

    slider.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
        
        if (slider.scrollLeft >= track.scrollWidth / 2) {
            slider.scrollLeft -= track.scrollWidth / 2;
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        } else if (slider.scrollLeft <= 0) {
            slider.scrollLeft += track.scrollWidth / 2;
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        }
    });

    slider.addEventListener('touchstart', (e) => {
        isDown = true;
        startX = e.touches[0].pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
        cancelAnimationFrame(animationId);
    });

    slider.addEventListener('touchend', () => { isDown = false; autoScroll(); });

    slider.addEventListener('touchmove', (e) => {
        if (!isDown) return;
        const x = e.touches[0].pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
        
        if (slider.scrollLeft >= track.scrollWidth / 2) {
            slider.scrollLeft -= track.scrollWidth / 2;
            startX = e.touches[0].pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        } else if (slider.scrollLeft <= 0) {
            slider.scrollLeft += track.scrollWidth / 2;
            startX = e.touches[0].pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        }
    });
});

// ========== SCROLL PROGRESS BAR ==========
window.addEventListener('scroll', () => {
    const scrollBar = document.getElementById('scrollProgressBar');
    if (scrollBar) {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercentage = (scrollTop / scrollHeight) * 100;
        scrollBar.style.width = scrollPercentage + '%';
    }
});

// ========== ACTIVE NAVBAR LINK (SCROLL SPY) ==========
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-section-link');

const spyOptions = {
    threshold: 0.2, // Trigger when 20% of the section is visible
    rootMargin: "-20% 0px -50% 0px" // Adjust calculation area to avoid early triggers
};

const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const currentId = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}, spyOptions);

sections.forEach(section => spyObserver.observe(section));

// ========== SCROLL REVEAL (INTERSECTION OBSERVER) ==========
// This is critical for making content visible (opacity: 1)
const revealElements = document.querySelectorAll('.reveal-up, .section-title');
const revealOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
}, revealOptions);

revealElements.forEach(el => revealObserver.observe(el));

// Fallback: If intersection observer fails or takes too long, reveal everything after 1s
setTimeout(() => {
    revealElements.forEach(el => el.classList.add('active'));
}, 1000);

// ========== 3D TILT & MAGNETIC LIQUID EFFECT ==========
const tiltCards = document.querySelectorAll('.glass-card, .glass-skill-card, .education-item, .activity-group, .course-group');

tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -10; 
        const rotateY = ((x - centerX) / centerX) * 10;
        
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
});

// ========== TYPING ANIMATION ==========
const swipeText = document.getElementById('swipeText');
if (swipeText) {
    const words = ['Graphic Designer', 'Creative Thinker', 'Ed-Tech Student'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            swipeText.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            swipeText.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }

        let typeSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentWord.length) {
            typeSpeed = 2000; // Pause at end of word
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 500; // Pause before typing new word
        }

        setTimeout(typeEffect, typeSpeed);
    }

    // Add cursor style via JS or assume CSS handles it
    swipeText.style.borderRight = '2px solid var(--primary-color)';
    swipeText.style.paddingRight = '5px';
    
    // Start animation
    setTimeout(typeEffect, 1000);
}
