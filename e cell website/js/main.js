// INTERSTELLAR LUXURY //

// 1. CURSOR REMOVED

// 2. HOVER REVEAL LOGIC
const revealImg = document.querySelector('.hover-reveal');
const items = document.querySelectorAll('.speaker-item');
let mouse = { x: 0, y: 0 }; // Keep mouse var for image reveal

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

items.forEach(item => {
    item.addEventListener('mouseenter', () => {
        // Show Image
        const imgUrl = item.getAttribute('data-img');
        if (imgUrl) {
            revealImg.style.backgroundImage = `url(${imgUrl})`;
            revealImg.style.opacity = 0.8;
            revealImg.style.transform = `translate(${mouse.x}px, ${mouse.y}px) scale(1) rotate(5deg)`;
        }
    });

    item.addEventListener('mouseleave', () => {
        revealImg.style.opacity = 0;
        revealImg.style.transform = `translate(${mouse.x}px, ${mouse.y}px) scale(0.8)`;
    });

    item.addEventListener('mousemove', () => {
        gsap.to(revealImg, {
            x: mouse.x,
            y: mouse.y,
            duration: 0.5,
            ease: "power3.out"
        });
    });
});

// 3. THREE.JS WARP STARS
const startThree = () => {
    const canvas = document.getElementById('gl-canvas');
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030303, 0.002);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 1;
    camera.rotation.x = Math.PI / 2;

    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    canvas.appendChild(renderer.domElement);

    // STAR GEOMETRY
    const points = [];
    for (let i = 0; i < 6000; i++) {
        let star = new THREE.Vector3(
            Math.random() * 600 - 300,
            Math.random() * 600 - 300,
            Math.random() * 600 - 300
        );
        points.push(star);
    } // Removed invalid 'points' variable redeclaration if any

    const starGeo = new THREE.BufferGeometry().setFromPoints(points);
    const sprite = new THREE.TextureLoader().load('https://threejs.org/examples/textures/sprites/disc.png');
    const starMat = new THREE.PointsMaterial({
        color: 0xaaaaaa,
        size: 0.7,
        map: sprite,
        transparent: true
    });

    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ANIMATE STARS (WARP SPEED)
    const animateStars = () => {
        const positions = starGeo.attributes.position.array;

        // Define speed based on global flag
        const speed = window.warpSpeed ? 20 : 2;

        for (let i = 1; i < positions.length; i += 3) {
            positions[i + 1] -= speed;
            if (positions[i + 1] < -200) {
                positions[i + 1] = 200;
            }
        }
        starGeo.attributes.position.needsUpdate = true;
        stars.rotation.y += 0.002;
        renderer.render(scene, camera);
        requestAnimationFrame(animateStars);
    };

    animateStars();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
};

startThree();

document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // 4. GSAP TEXT REVEAL & TRANSITION SEQUENCE
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    // Initial State
    gsap.set('.title-1 span', { y: 100, opacity: 0 });
    gsap.set('.title-2', { scale: 0.5, opacity: 0, filter: 'blur(20px)' });

    // SEQUENCE
    tl.to('.title-1 span', {
        y: 0,
        opacity: 1,
        duration: 1.5,
        stagger: 0.2
    })
        .to('.title-1', {
            scale: 2,
            opacity: 0,
            filter: 'blur(20px)',
            duration: 1.5,
            delay: 1,
            ease: "power2.in"
        })
        .call(() => {
            window.warpSpeed = true;
            setTimeout(() => { window.warpSpeed = false; }, 2000);
        }, null, "-=0.5")
        .to('.title-2', {
            scale: 1,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 2,
            ease: "expo.out"
        }, "-=0.5");

    // 5. ACCORDION LOGIC
    const accItems = document.querySelectorAll('.accordion-item');
    accItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            // Remove active from others
            accItems.forEach(i => i.classList.remove('active'));
            // Add to current
            item.classList.add('active');
        });
    });

    // 6. STANDARD REVEAL FOR OTHER SECTIONS
    gsap.utils.toArray('.section:not(#speakers) h2, .section:not(#speakers) p, .section:not(#speakers) > div').forEach(el => {
        gsap.from(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
            },
            y: 50,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        });
    });

    // 7. LUMINESCENT GALLERY LOGIC
    const galleryTrack = document.getElementById('gallery-track');
    const galleryGlow = document.querySelector('.gallery-bg-glow');
    const galleryItems = document.querySelectorAll('.gallery-item');

    if (galleryTrack) {
        let isDown = false;
        let startX;
        let scrollLeft;

        galleryTrack.addEventListener('mousedown', (e) => {
            isDown = true;
            galleryTrack.style.cursor = 'grabbing';
            startX = e.pageX - galleryTrack.offsetLeft;
            scrollLeft = galleryTrack.scrollLeft;
        });

        galleryTrack.addEventListener('mouseleave', () => {
            isDown = false;
            galleryTrack.style.cursor = 'grab';
        });

        galleryTrack.addEventListener('mouseup', () => {
            isDown = false;
            galleryTrack.style.cursor = 'grab';
        });

        galleryTrack.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - galleryTrack.offsetLeft;
            const walk = (x - startX) * 2;
            galleryTrack.scrollLeft = scrollLeft - walk;
        });

        // Background Color Sync on Scroll
        galleryTrack.addEventListener('scroll', () => {
            const trackRect = galleryTrack.getBoundingClientRect();
            const centerX = trackRect.left + trackRect.width / 2;

            galleryItems.forEach(item => {
                const rect = item.getBoundingClientRect();
                const itemCenter = rect.left + rect.width / 2;

                if (Math.abs(itemCenter - centerX) < 300) {
                    const color = item.getAttribute('data-color');
                    if (galleryGlow) {
                        galleryGlow.style.background = `radial-gradient(circle at center, ${color} 0%, transparent 70%)`;
                    }
                }
            });
        });
    }

});
