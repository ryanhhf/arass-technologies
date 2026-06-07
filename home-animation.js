/* ============================================================
   ARASS Technologies — Cinematic Hero Animation
   Particles morph into "ARASS" text, then scatter into a
   persistent particle-network background.
   ============================================================ */

(function () {
    'use strict';

    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H, dpr;
    let particles = [];
    let textPoints = [];
    let mouse = { x: -9999, y: -9999 };
    const PARTICLE_COUNT = 800;
    const CONNECTION_DIST = 100;

    // Animation phases
    const PHASE = { SCATTER: 0, CONVERGE: 1, HOLD: 2, EXPLODE: 3, AMBIENT: 4 };
    let phase = PHASE.SCATTER;
    let phaseStart = 0;
    const SCATTER_DUR = 800;
    const CONVERGE_DUR = 2200;
    const HOLD_DUR = 600;
    const EXPLODE_DUR = 800;

    // ---- Setup ----
    function resize() {
        dpr = window.devicePixelRatio || 1;
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sampleText();
    }

    // ---- Sample text pixels ----
    function sampleText() {
        const offscreen = document.createElement('canvas');
        const octx = offscreen.getContext('2d');
        offscreen.width = W;
        offscreen.height = H;

        // Determine font size based on screen width
        let fontSize = Math.min(W * 0.18, 220);
        if (W < 600) fontSize = W * 0.22;

        octx.fillStyle = '#fff';
        octx.font = `900 ${fontSize}px Outfit, sans-serif`;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText('ARASS', W / 2, H / 2 - 10);

        const imageData = octx.getImageData(0, 0, W, H);
        const data = imageData.data;

        textPoints = [];
        const gap = 4; // Sample every 4 pixels
        for (let y = 0; y < H; y += gap) {
            for (let x = 0; x < W; x += gap) {
                const i = (y * W + x) * 4;
                if (data[i + 3] > 128) {
                    textPoints.push({ x, y });
                }
            }
        }

        // Shuffle and limit
        textPoints.sort(() => Math.random() - 0.5);
        if (textPoints.length > PARTICLE_COUNT) {
            textPoints = textPoints.slice(0, PARTICLE_COUNT);
        }
    }

    // ---- Particle class ----
    class Particle {
        constructor(index) {
            this.index = index;

            // Start scattered randomly
            this.x = Math.random() * W;
            this.y = Math.random() * H;

            // Random velocity for ambient
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;

            // Target position (from text sample)
            this.tx = 0;
            this.ty = 0;

            // Spawn position (edges for cinematic entry)
            const side = Math.floor(Math.random() * 4);
            if (side === 0) { this.x = Math.random() * W; this.y = -50; }
            else if (side === 1) { this.x = W + 50; this.y = Math.random() * H; }
            else if (side === 2) { this.x = Math.random() * W; this.y = H + 50; }
            else { this.x = -50; this.y = Math.random() * H; }

            this.originX = this.x;
            this.originY = this.y;

            // Explosion destination
            this.ex = 0;
            this.ey = 0;

            // Visual
            this.size = Math.random() * 2.5 + 0.8;
            this.baseAlpha = Math.random() * 0.5 + 0.4;
            this.alpha = 0;
            this.hue = 210 + Math.random() * 30; // Blue spectrum
            this.saturation = 80 + Math.random() * 20;

            // Ambient wander
            this.wanderAngle = Math.random() * Math.PI * 2;
            this.wanderSpeed = Math.random() * 0.3 + 0.1;
        }

        assignTarget(point) {
            this.tx = point.x;
            this.ty = point.y;
            // Explosion target - radiate outward from center
            const angle = Math.atan2(point.y - H / 2, point.x - W / 2) + (Math.random() - 0.5) * 0.8;
            const dist = 200 + Math.random() * 400;
            this.ex = W / 2 + Math.cos(angle) * dist;
            this.ey = H / 2 + Math.sin(angle) * dist;
        }

        update(progress, currentPhase) {
            if (currentPhase === PHASE.SCATTER) {
                // Particles start appearing, floating inward
                this.alpha = Math.min(progress * 2, this.baseAlpha * 0.6);
                const drift = Math.min(progress, 1);
                this.x = this.originX + (W / 2 - this.originX) * drift * 0.15;
                this.y = this.originY + (H / 2 - this.originY) * drift * 0.15;
            }

            else if (currentPhase === PHASE.CONVERGE) {
                // Ease toward text position
                const ease = easeOutExpo(Math.min(progress, 1));
                const startX = this.originX + (W / 2 - this.originX) * 0.15;
                const startY = this.originY + (H / 2 - this.originY) * 0.15;
                this.x = startX + (this.tx - startX) * ease;
                this.y = startY + (this.ty - startY) * ease;
                this.alpha = this.baseAlpha * 0.6 + ease * (1 - this.baseAlpha * 0.6);
            }

            else if (currentPhase === PHASE.HOLD) {
                // Locked in place, pulsing
                this.x = this.tx + Math.sin(Date.now() * 0.005 + this.index) * 1;
                this.y = this.ty + Math.cos(Date.now() * 0.005 + this.index) * 1;
                this.alpha = 0.8 + Math.sin(Date.now() * 0.01 + this.index * 0.5) * 0.2;
            }

            else if (currentPhase === PHASE.EXPLODE) {
                // Particles fly outward
                const ease = easeOutCubic(Math.min(progress, 1));
                this.x = this.tx + (this.ex - this.tx) * ease;
                this.y = this.ty + (this.ey - this.ty) * ease;
                this.alpha = 1 - progress * 0.5;
            }

            else if (currentPhase === PHASE.AMBIENT) {
                // Free-floating particle network
                this.wanderAngle += (Math.random() - 0.5) * 0.04;
                this.vx += Math.cos(this.wanderAngle) * 0.01;
                this.vy += Math.sin(this.wanderAngle) * 0.01;

                // Damping
                this.vx *= 0.99;
                this.vy *= 0.99;

                // Speed limit
                const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
                if (speed > 1) {
                    this.vx = (this.vx / speed) * 1;
                    this.vy = (this.vy / speed) * 1;
                }

                this.x += this.vx;
                this.y += this.vy;

                // Mouse repulsion
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    this.vx -= dx * force * 0.01;
                    this.vy -= dy * force * 0.01;
                }

                // Wrap
                if (this.x < -20) this.x = W + 20;
                if (this.x > W + 20) this.x = -20;
                if (this.y < -20) this.y = H + 20;
                if (this.y > H + 20) this.y = -20;

                this.alpha = this.baseAlpha * 0.5;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${this.hue}, ${this.saturation}%, 65%, ${this.alpha})`;
            ctx.fill();
        }
    }


    // ---- Easing functions ----
    function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }


    // ---- Initialize ----
    function init() {
        resize();
        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const p = new Particle(i);
            if (i < textPoints.length) {
                p.assignTarget(textPoints[i]);
            } else {
                // Extra ambient particles
                p.tx = Math.random() * W;
                p.ty = Math.random() * H;
                p.ex = Math.random() * W;
                p.ey = Math.random() * H;
            }
            particles.push(p);
        }
        phase = PHASE.SCATTER;
        phaseStart = performance.now();
    }


    // ---- Draw connections ----
    function drawConnections() {
        const maxConn = phase === PHASE.AMBIENT ? CONNECTION_DIST : CONNECTION_DIST * 0.7;
        const alphaMultiplier = phase === PHASE.AMBIENT ? 0.06 : 0.1;

        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = dx * dx + dy * dy;
                if (dist < maxConn * maxConn) {
                    const alpha = (1 - Math.sqrt(dist) / maxConn) * alphaMultiplier;
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }


    // ---- Lens flare during hold ----
    function drawLensFlare(progress) {
        if (phase !== PHASE.HOLD && phase !== PHASE.CONVERGE) return;
        const intensity = phase === PHASE.HOLD ? 0.6 : progress * 0.4;
        const cx = W / 2;
        const cy = H / 2;

        // Central glow
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 300);
        grad.addColorStop(0, `rgba(59, 130, 246, ${intensity * 0.15})`);
        grad.addColorStop(0.5, `rgba(59, 130, 246, ${intensity * 0.05})`);
        grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Horizontal streak
        ctx.save();
        ctx.globalAlpha = intensity * 0.3;
        const streakGrad = ctx.createLinearGradient(cx - 400, cy, cx + 400, cy);
        streakGrad.addColorStop(0, 'rgba(59, 130, 246, 0)');
        streakGrad.addColorStop(0.3, 'rgba(96, 165, 250, 0.5)');
        streakGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)');
        streakGrad.addColorStop(0.7, 'rgba(96, 165, 250, 0.5)');
        streakGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
        ctx.fillStyle = streakGrad;
        ctx.fillRect(cx - 400, cy - 2, 800, 4);
        ctx.restore();
    }


    // ---- Scanline effect ----
    let scanY = 0;
    function drawScanlines() {
        if (phase === PHASE.AMBIENT) return;
        ctx.save();
        ctx.globalAlpha = 0.03;
        for (let y = 0; y < H; y += 4) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, y, W, 2);
        }

        // Moving scanline
        scanY = (scanY + 2) % H;
        ctx.globalAlpha = 0.06;
        ctx.fillStyle = 'rgba(96, 165, 250, 0.5)';
        ctx.fillRect(0, scanY, W, 2);
        ctx.restore();
    }


    // ---- Floating geometric shapes ----
    const shapes = [];
    for (let i = 0; i < 6; i++) {
        shapes.push({
            x: Math.random(),
            y: Math.random(),
            size: 30 + Math.random() * 50,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.005,
            type: Math.floor(Math.random() * 3), // 0: triangle, 1: diamond, 2: hexagon
            alpha: 0.03 + Math.random() * 0.04,
            driftX: (Math.random() - 0.5) * 0.1,
            driftY: (Math.random() - 0.5) * 0.1,
        });
    }

    function drawShapes() {
        shapes.forEach(s => {
            s.rotation += s.rotSpeed;
            s.x += s.driftX / W;
            s.y += s.driftY / H;
            if (s.x < -0.1) s.x = 1.1;
            if (s.x > 1.1) s.x = -0.1;
            if (s.y < -0.1) s.y = 1.1;
            if (s.y > 1.1) s.y = -0.1;

            const cx = s.x * W;
            const cy = s.y * H;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(s.rotation);
            ctx.strokeStyle = `rgba(96, 165, 250, ${s.alpha})`;
            ctx.lineWidth = 1;

            if (s.type === 0) {
                // Triangle
                ctx.beginPath();
                ctx.moveTo(0, -s.size);
                ctx.lineTo(s.size * 0.87, s.size * 0.5);
                ctx.lineTo(-s.size * 0.87, s.size * 0.5);
                ctx.closePath();
                ctx.stroke();
            } else if (s.type === 1) {
                // Diamond
                ctx.beginPath();
                ctx.moveTo(0, -s.size);
                ctx.lineTo(s.size * 0.6, 0);
                ctx.lineTo(0, s.size);
                ctx.lineTo(-s.size * 0.6, 0);
                ctx.closePath();
                ctx.stroke();
            } else {
                // Hexagon
                ctx.beginPath();
                for (let i = 0; i < 6; i++) {
                    const angle = (Math.PI / 3) * i - Math.PI / 6;
                    const px = Math.cos(angle) * s.size * 0.6;
                    const py = Math.sin(angle) * s.size * 0.6;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.stroke();
            }

            ctx.restore();
        });
    }


    // ---- Main render loop ----
    function render(now) {
        ctx.clearRect(0, 0, W, H);

        const elapsed = now - phaseStart;

        // Phase management
        if (phase === PHASE.SCATTER && elapsed > SCATTER_DUR) {
            phase = PHASE.CONVERGE;
            phaseStart = now;
        } else if (phase === PHASE.CONVERGE && elapsed > CONVERGE_DUR) {
            phase = PHASE.HOLD;
            phaseStart = now;
        } else if (phase === PHASE.HOLD && elapsed > HOLD_DUR) {
            phase = PHASE.EXPLODE;
            phaseStart = now;
        } else if (phase === PHASE.EXPLODE && elapsed > EXPLODE_DUR) {
            phase = PHASE.AMBIENT;
            phaseStart = now;
            // Re-distribute particles
            particles.forEach(p => {
                p.vx = (Math.random() - 0.5) * 1.5;
                p.vy = (Math.random() - 0.5) * 1.5;
            });
        }

        const progress = elapsed / (
            phase === PHASE.SCATTER ? SCATTER_DUR :
            phase === PHASE.CONVERGE ? CONVERGE_DUR :
            phase === PHASE.HOLD ? HOLD_DUR :
            phase === PHASE.EXPLODE ? EXPLODE_DUR : 1
        );

        // Draw background elements
        drawShapes();

        // Update and draw particles
        particles.forEach(p => {
            p.update(Math.min(progress, 1), phase);
            p.draw();
        });

        // Connections (skip during scatter for perf)
        if (phase !== PHASE.SCATTER) {
            drawConnections();
        }

        // Effects
        drawLensFlare(progress);
        drawScanlines();

        requestAnimationFrame(render);
    }


    // ---- Event listeners ----
    window.addEventListener('resize', () => {
        resize();
        particles.forEach((p, i) => {
            if (i < textPoints.length) {
                p.assignTarget(textPoints[i]);
            }
        });
    });

    canvas.parentElement.addEventListener('mousemove', e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });


    // ---- Wait for fonts then start ----
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            init();
            requestAnimationFrame(render);
        });
    } else {
        window.addEventListener('load', () => {
            init();
            requestAnimationFrame(render);
        });
    }

})();
