/* ============================================================
   ARASS Technologies — Unique Sub-Page Hero Animations
   Services: Wireframe Globe | About: Matrix Rain
   Pricing: Crystal Prisms  | Contact: Aurora Waves
   ============================================================ */

(function () {
    'use strict';

    const canvas = document.getElementById('page-hero-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const page = document.body.dataset.page;
    let W, H, dpr, mouse = { x: -9999, y: -9999 };

    function resize() {
        const hero = canvas.parentElement;
        dpr = window.devicePixelRatio || 1;
        W = hero.offsetWidth;
        H = hero.offsetHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    // ================================================================
    //  SERVICES PAGE — 3D Wireframe Globe with Orbiting Nodes
    // ================================================================
    function servicesAnimation() {
        const nodes = [];
        const connections = [];
        const GLOBE_RADIUS = Math.min(W, H) * 0.32;
        const NODE_COUNT = 80;
        let rotation = 0;
        let tilt = 0.4;

        // Generate nodes on a sphere
        for (let i = 0; i < NODE_COUNT; i++) {
            const phi = Math.acos(1 - 2 * (i + 0.5) / NODE_COUNT);
            const theta = Math.PI * (1 + Math.sqrt(5)) * i; // Golden angle
            nodes.push({
                phi, theta,
                size: 1.5 + Math.random() * 2,
                pulse: Math.random() * Math.PI * 2,
                pulseSpeed: 0.02 + Math.random() * 0.02,
            });
        }

        // Pre-compute connections (nearby nodes)
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const d = Math.abs(nodes[i].phi - nodes[j].phi) + Math.abs(Math.sin(nodes[i].theta - nodes[j].theta));
                if (d < 0.8) {
                    connections.push([i, j]);
                }
            }
        }

        // Orbiting rings
        const rings = [
            { radius: GLOBE_RADIUS * 1.3, speed: 0.008, tiltX: 0.3, tiltY: 0.1, dots: 3, color: '59, 130, 246' },
            { radius: GLOBE_RADIUS * 1.5, speed: -0.005, tiltX: -0.2, tiltY: 0.4, dots: 2, color: '6, 182, 212' },
            { radius: GLOBE_RADIUS * 1.15, speed: 0.012, tiltX: 0.5, tiltY: -0.2, dots: 4, color: '99, 102, 241' },
        ];

        function project(phi, theta, rot) {
            const x = GLOBE_RADIUS * Math.sin(phi) * Math.cos(theta + rot);
            const y = GLOBE_RADIUS * Math.cos(phi) * Math.cos(tilt) - GLOBE_RADIUS * Math.sin(phi) * Math.sin(theta + rot) * Math.sin(tilt);
            const z = GLOBE_RADIUS * Math.sin(phi) * Math.sin(theta + rot) * Math.cos(tilt) + GLOBE_RADIUS * Math.cos(phi) * Math.sin(tilt);
            const scale = 1 + z / (GLOBE_RADIUS * 3);
            return { x: W / 2 + x, y: H / 2 + y, z, scale };
        }

        function render() {
            ctx.clearRect(0, 0, W, H);
            rotation += 0.003;

            // Mouse influence on tilt
            if (mouse.x > 0) {
                tilt += ((mouse.y / H - 0.5) * 0.8 - tilt) * 0.02;
            }

            const projected = nodes.map(n => project(n.phi, n.theta, rotation));

            // Draw connections
            connections.forEach(([i, j]) => {
                const a = projected[i], b = projected[j];
                const avgZ = (a.z + b.z) / 2;
                const alpha = Math.max(0, 0.03 + (avgZ / GLOBE_RADIUS) * 0.06);
                ctx.beginPath();
                ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            });

            // Draw nodes
            nodes.forEach((n, i) => {
                const p = projected[i];
                n.pulse += n.pulseSpeed;
                const alpha = Math.max(0.1, 0.3 + (p.z / GLOBE_RADIUS) * 0.5 + Math.sin(n.pulse) * 0.1);
                const size = n.size * p.scale;

                ctx.beginPath();
                ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(96, 165, 250, ${alpha})`;
                ctx.fill();

                // Glow for front-facing nodes
                if (p.z > GLOBE_RADIUS * 0.3) {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, size * 3, 0, Math.PI * 2);
                    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 3);
                    grad.addColorStop(0, `rgba(59, 130, 246, ${alpha * 0.3})`);
                    grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
                    ctx.fillStyle = grad;
                    ctx.fill();
                }
            });

            // Orbiting rings
            rings.forEach(ring => {
                ring._angle = (ring._angle || 0) + ring.speed;
                ctx.beginPath();
                ctx.strokeStyle = `rgba(${ring.color}, 0.06)`;
                ctx.lineWidth = 1;
                ctx.ellipse(W / 2, H / 2, ring.radius, ring.radius * 0.35, ring.tiltX, 0, Math.PI * 2);
                ctx.stroke();

                // Dots on ring
                for (let d = 0; d < ring.dots; d++) {
                    const angle = ring._angle + (Math.PI * 2 / ring.dots) * d;
                    const dx = W / 2 + Math.cos(angle) * ring.radius;
                    const dy = H / 2 + Math.sin(angle) * ring.radius * 0.35;

                    ctx.beginPath();
                    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${ring.color}, 0.6)`;
                    ctx.fill();

                    const glow = ctx.createRadialGradient(dx, dy, 0, dx, dy, 15);
                    glow.addColorStop(0, `rgba(${ring.color}, 0.2)`);
                    glow.addColorStop(1, `rgba(${ring.color}, 0)`);
                    ctx.fillStyle = glow;
                    ctx.beginPath();
                    ctx.arc(dx, dy, 15, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            requestAnimationFrame(render);
        }
        render();
    }


    // ================================================================
    //  ABOUT PAGE — Matrix Digital Rain (Blue-Themed)
    // ================================================================
    function aboutAnimation() {
        const FONT_SIZE = 14;
        const columns = Math.floor(W / FONT_SIZE);
        const drops = new Array(columns).fill(0).map(() => Math.random() * -50);
        const speeds = new Array(columns).fill(0).map(() => 0.3 + Math.random() * 0.7);
        const chars = 'ARASS01アイウエオカキクケコ{}[]<>/=+*&^%$#@!;:λΔΣΩπ∞≈'.split('');
        const brightColumns = new Set();

        // Randomly highlight some columns
        for (let i = 0; i < columns * 0.15; i++) {
            brightColumns.add(Math.floor(Math.random() * columns));
        }

        // Trailing characters per column
        const trails = new Array(columns).fill(null).map(() => []);

        function render() {
            // Semi-transparent overlay for trail effect
            ctx.fillStyle = 'rgba(2, 6, 23, 0.06)';
            ctx.fillRect(0, 0, W, H);

            ctx.font = `${FONT_SIZE}px 'JetBrains Mono', 'Fira Code', monospace`;

            for (let i = 0; i < columns; i++) {
                const x = i * FONT_SIZE;
                const y = drops[i] * FONT_SIZE;
                const char = chars[Math.floor(Math.random() * chars.length)];
                const isBright = brightColumns.has(i);

                // Leading character (brightest)
                if (y > 0 && y < H) {
                    ctx.fillStyle = isBright ? 'rgba(147, 197, 253, 0.95)' : 'rgba(96, 165, 250, 0.85)';
                    ctx.fillText(char, x, y);

                    // Glow effect on leading char
                    ctx.shadowColor = 'rgba(59, 130, 246, 0.5)';
                    ctx.shadowBlur = isBright ? 12 : 6;
                    ctx.fillText(char, x, y);
                    ctx.shadowBlur = 0;
                }

                drops[i] += speeds[i];

                // Reset when off screen
                if (drops[i] * FONT_SIZE > H && Math.random() > 0.98) {
                    drops[i] = Math.random() * -20;
                    speeds[i] = 0.3 + Math.random() * 0.7;
                }
            }

            // Occasional bright "decoded" word flash
            if (Math.random() < 0.005) {
                const words = ['DEPLOY', 'SCALE', 'BUILD', 'ASYNC', 'CLOUD', 'ARASS', 'QUERY', 'INDEX'];
                const word = words[Math.floor(Math.random() * words.length)];
                const wx = Math.floor(Math.random() * (W - 100));
                const wy = Math.floor(Math.random() * H);
                ctx.font = `bold ${FONT_SIZE + 2}px 'JetBrains Mono', monospace`;
                ctx.fillStyle = 'rgba(191, 219, 254, 0.8)';
                ctx.shadowColor = 'rgba(59, 130, 246, 0.8)';
                ctx.shadowBlur = 20;
                ctx.fillText(word, wx, wy);
                ctx.shadowBlur = 0;
            }

            requestAnimationFrame(render);
        }

        // Initial clear
        ctx.fillStyle = 'rgba(2, 6, 23, 1)';
        ctx.fillRect(0, 0, W, H);
        render();
    }


    // ================================================================
    //  PRICING PAGE — Floating Crystal Prisms
    // ================================================================
    function pricingAnimation() {
        const crystals = [];
        const CRYSTAL_COUNT = 12;

        class Crystal {
            constructor() {
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.z = Math.random() * 200;
                this.size = 20 + Math.random() * 40;
                this.rotation = Math.random() * Math.PI * 2;
                this.rotSpeed = (Math.random() - 0.5) * 0.008;
                this.floatPhase = Math.random() * Math.PI * 2;
                this.floatSpeed = 0.005 + Math.random() * 0.01;
                this.floatAmp = 15 + Math.random() * 25;
                this.driftX = (Math.random() - 0.5) * 0.15;
                this.driftY = (Math.random() - 0.5) * 0.1;
                this.type = Math.floor(Math.random() * 3); // 0: diamond, 1: hexagon, 2: octagon
                this.alpha = 0.04 + Math.random() * 0.06;
                this.hue = 210 + Math.random() * 40;
                this.shimmerPhase = Math.random() * Math.PI * 2;
            }

            update() {
                this.rotation += this.rotSpeed;
                this.floatPhase += this.floatSpeed;
                this.shimmerPhase += 0.03;
                this.x += this.driftX;
                this.y += this.driftY;

                // Mouse parallax
                if (mouse.x > 0) {
                    const parallax = this.z / 200;
                    this.drawX = this.x + (mouse.x - W / 2) * parallax * 0.03;
                    this.drawY = this.y + (mouse.y - H / 2) * parallax * 0.03 + Math.sin(this.floatPhase) * this.floatAmp;
                } else {
                    this.drawX = this.x;
                    this.drawY = this.y + Math.sin(this.floatPhase) * this.floatAmp;
                }

                // Wrap
                if (this.x < -60) this.x = W + 60;
                if (this.x > W + 60) this.x = -60;
                if (this.y < -60) this.y = H + 60;
                if (this.y > H + 60) this.y = -60;
            }

            draw() {
                ctx.save();
                ctx.translate(this.drawX, this.drawY);
                ctx.rotate(this.rotation);

                const shimmer = Math.sin(this.shimmerPhase) * 0.02;
                const baseAlpha = this.alpha + shimmer;

                // Crystal body
                ctx.strokeStyle = `hsla(${this.hue}, 80%, 65%, ${baseAlpha + 0.02})`;
                ctx.lineWidth = 1;

                if (this.type === 0) {
                    // Diamond
                    ctx.beginPath();
                    ctx.moveTo(0, -this.size);
                    ctx.lineTo(this.size * 0.5, 0);
                    ctx.lineTo(0, this.size * 0.7);
                    ctx.lineTo(-this.size * 0.5, 0);
                    ctx.closePath();
                    ctx.stroke();

                    // Inner facets
                    ctx.beginPath();
                    ctx.moveTo(0, -this.size);
                    ctx.lineTo(0, this.size * 0.7);
                    ctx.moveTo(-this.size * 0.5, 0);
                    ctx.lineTo(this.size * 0.5, 0);
                    ctx.strokeStyle = `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.5})`;
                    ctx.stroke();

                    // Fill gradient
                    const grad = ctx.createLinearGradient(0, -this.size, 0, this.size * 0.7);
                    grad.addColorStop(0, `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.3})`);
                    grad.addColorStop(0.5, `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.05})`);
                    grad.addColorStop(1, `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.15})`);
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.moveTo(0, -this.size);
                    ctx.lineTo(this.size * 0.5, 0);
                    ctx.lineTo(0, this.size * 0.7);
                    ctx.lineTo(-this.size * 0.5, 0);
                    ctx.closePath();
                    ctx.fill();

                } else if (this.type === 1) {
                    // Hexagon
                    ctx.beginPath();
                    for (let i = 0; i < 6; i++) {
                        const angle = (Math.PI / 3) * i - Math.PI / 6;
                        const px = Math.cos(angle) * this.size * 0.5;
                        const py = Math.sin(angle) * this.size * 0.5;
                        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.stroke();

                    // Inner structure
                    for (let i = 0; i < 6; i++) {
                        const angle = (Math.PI / 3) * i - Math.PI / 6;
                        ctx.beginPath();
                        ctx.moveTo(0, 0);
                        ctx.lineTo(Math.cos(angle) * this.size * 0.5, Math.sin(angle) * this.size * 0.5);
                        ctx.strokeStyle = `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.3})`;
                        ctx.stroke();
                    }

                    // Fill
                    ctx.fillStyle = `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.08})`;
                    ctx.beginPath();
                    for (let i = 0; i < 6; i++) {
                        const angle = (Math.PI / 3) * i - Math.PI / 6;
                        const px = Math.cos(angle) * this.size * 0.5;
                        const py = Math.sin(angle) * this.size * 0.5;
                        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.fill();

                } else {
                    // Elongated prism
                    const w = this.size * 0.3;
                    const h = this.size;
                    ctx.beginPath();
                    ctx.moveTo(0, -h);
                    ctx.lineTo(w, -h * 0.3);
                    ctx.lineTo(w, h * 0.3);
                    ctx.lineTo(0, h);
                    ctx.lineTo(-w, h * 0.3);
                    ctx.lineTo(-w, -h * 0.3);
                    ctx.closePath();
                    ctx.stroke();

                    // Fill
                    const grad = ctx.createLinearGradient(-w, 0, w, 0);
                    grad.addColorStop(0, `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.15})`);
                    grad.addColorStop(0.5, `hsla(${this.hue}, 80%, 65%, ${baseAlpha * 0.03})`);
                    grad.addColorStop(1, `hsla(${this.hue + 20}, 80%, 65%, ${baseAlpha * 0.1})`);
                    ctx.fillStyle = grad;
                    ctx.fill();
                }

                // Light refraction sparkle
                if (Math.sin(this.shimmerPhase * 2) > 0.7) {
                    ctx.beginPath();
                    const sx = Math.cos(this.shimmerPhase) * this.size * 0.2;
                    const sy = Math.sin(this.shimmerPhase) * this.size * 0.2;
                    ctx.arc(sx, sy, 2, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + shimmer * 5})`;
                    ctx.fill();
                }

                ctx.restore();
            }
        }

        for (let i = 0; i < CRYSTAL_COUNT; i++) {
            crystals.push(new Crystal());
        }

        // Light beams
        const beams = [];
        for (let i = 0; i < 4; i++) {
            beams.push({
                x: Math.random() * W,
                angle: -Math.PI / 4 + Math.random() * 0.5,
                width: 40 + Math.random() * 60,
                alpha: 0.01 + Math.random() * 0.02,
                speed: 0.2 + Math.random() * 0.3,
            });
        }

        function render() {
            ctx.clearRect(0, 0, W, H);

            // Draw light beams
            beams.forEach(beam => {
                beam.x += beam.speed;
                if (beam.x > W + 200) beam.x = -200;

                ctx.save();
                ctx.translate(beam.x, 0);
                ctx.rotate(beam.angle);
                const grad = ctx.createLinearGradient(-beam.width / 2, 0, beam.width / 2, 0);
                grad.addColorStop(0, 'rgba(59, 130, 246, 0)');
                grad.addColorStop(0.5, `rgba(59, 130, 246, ${beam.alpha})`);
                grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(-beam.width / 2, -H, beam.width, H * 3);
                ctx.restore();
            });

            // Draw crystals (sorted by z for depth)
            crystals.sort((a, b) => a.z - b.z);
            crystals.forEach(c => {
                c.update();
                c.draw();
            });

            requestAnimationFrame(render);
        }
        render();
    }


    // ================================================================
    //  CONTACT PAGE — Particle Network (like Home page)
    // ================================================================
    function contactAnimation() {
        const PARTICLE_COUNT = 120;
        const CONNECTION_DIST = 110;
        const particles = [];

        class Particle {
            constructor() {
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.size = Math.random() * 2.5 + 0.8;
                this.alpha = Math.random() * 0.4 + 0.2;
                this.hue = 210 + Math.random() * 30;
                this.wanderAngle = Math.random() * Math.PI * 2;
            }

            update() {
                this.wanderAngle += (Math.random() - 0.5) * 0.04;
                this.vx += Math.cos(this.wanderAngle) * 0.008;
                this.vy += Math.sin(this.wanderAngle) * 0.008;
                this.vx *= 0.99;
                this.vy *= 0.99;

                const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
                if (speed > 0.8) {
                    this.vx = (this.vx / speed) * 0.8;
                    this.vy = (this.vy / speed) * 0.8;
                }

                this.x += this.vx;
                this.y += this.vy;

                // Mouse repulsion
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 140) {
                    const force = (140 - dist) / 140;
                    this.vx -= dx * force * 0.012;
                    this.vy -= dy * force * 0.012;
                }

                // Wrap
                if (this.x < -10) this.x = W + 10;
                if (this.x > W + 10) this.x = -10;
                if (this.y < -10) this.y = H + 10;
                if (this.y > H + 10) this.y = -10;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${this.hue}, 80%, 65%, ${this.alpha})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }

        // Floating geometric shapes
        const shapes = [];
        for (let i = 0; i < 5; i++) {
            shapes.push({
                x: Math.random() * W,
                y: Math.random() * H,
                size: 25 + Math.random() * 45,
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.004,
                type: Math.floor(Math.random() * 3),
                alpha: 0.03 + Math.random() * 0.03,
                driftX: (Math.random() - 0.5) * 0.08,
                driftY: (Math.random() - 0.5) * 0.08,
            });
        }

        function render() {
            ctx.clearRect(0, 0, W, H);

            // Shapes
            shapes.forEach(s => {
                s.rotation += s.rotSpeed;
                s.x += s.driftX;
                s.y += s.driftY;
                if (s.x < -60) s.x = W + 60;
                if (s.x > W + 60) s.x = -60;
                if (s.y < -60) s.y = H + 60;
                if (s.y > H + 60) s.y = -60;

                ctx.save();
                ctx.translate(s.x, s.y);
                ctx.rotate(s.rotation);
                ctx.strokeStyle = `rgba(96, 165, 250, ${s.alpha})`;
                ctx.lineWidth = 1;

                if (s.type === 0) {
                    ctx.beginPath();
                    ctx.moveTo(0, -s.size);
                    ctx.lineTo(s.size * 0.87, s.size * 0.5);
                    ctx.lineTo(-s.size * 0.87, s.size * 0.5);
                    ctx.closePath();
                    ctx.stroke();
                } else if (s.type === 1) {
                    ctx.beginPath();
                    ctx.moveTo(0, -s.size);
                    ctx.lineTo(s.size * 0.6, 0);
                    ctx.lineTo(0, s.size);
                    ctx.lineTo(-s.size * 0.6, 0);
                    ctx.closePath();
                    ctx.stroke();
                } else {
                    ctx.beginPath();
                    for (let i = 0; i < 6; i++) {
                        const angle = (Math.PI / 3) * i - Math.PI / 6;
                        const px = Math.cos(angle) * s.size * 0.5;
                        const py = Math.sin(angle) * s.size * 0.5;
                        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.stroke();
                }
                ctx.restore();
            });

            // Update & draw particles
            particles.forEach(p => { p.update(); p.draw(); });

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = dx * dx + dy * dy;
                    if (dist < CONNECTION_DIST * CONNECTION_DIST) {
                        const alpha = (1 - Math.sqrt(dist) / CONNECTION_DIST) * 0.08;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }

            requestAnimationFrame(render);
        }
        render();
    }


    // ---- Dispatch based on page ----
    switch (page) {
        case 'services': servicesAnimation(); break;
        case 'about': aboutAnimation(); break;
        case 'pricing': pricingAnimation(); break;
        case 'contact': contactAnimation(); break;
    }

})();
