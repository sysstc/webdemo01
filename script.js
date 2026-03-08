// ==========================================
// Particle Animation System
// ==========================================
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];

// Mouse tracking
let mouse = {
    x: null,
    y: null,
    radius: 120 // Interaction radius
};

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    init(); // Reinitialize particles on resize to maintain density
}

window.addEventListener('resize', resize);

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

// Remove mouse interaction when leaving window
window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

class Particle {
    constructor(x, y, dx, dy, size, color) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.size = size;
        this.color = color;
        // Base positions to return to
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 25) + 5;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    update() {
        // Continuous floating movement
        this.y += this.dy;
        this.x += this.dx;

        // Boundary reflection
        if (this.x > width || this.x < 0) this.dx = -this.dx;
        if (this.y > height || this.y < 0) this.dy = -this.dy;

        // Mouse interaction logic
        if (mouse.x != null && mouse.y != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            // Mouse repel effect
            if (distance < mouse.radius) {
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                let force = (mouse.radius - distance) / mouse.radius;
                
                let directionX = forceDirectionX * force * this.density;
                let directionY = forceDirectionY * force * this.density;
                
                this.x -= directionX;
                this.y -= directionY;
            }
        }
        
        this.draw();
    }
}

// Initialize particle network
function init() {
    particles = [];
    resize(); // ensures w/h are set
    // Calculate number of particles based on screen size
    let numberOfParticles = (canvas.height * canvas.width) / 12000;
    
    // Aesthetic color palette derived from CSS
    const colors = ['#8a2be2', '#4169e1', '#00ffff', 'rgba(255,255,255,0.5)'];
    
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 0.5;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let dx = (Math.random() - 0.5) * 0.4;
        let dy = (Math.random() - 0.5) * 0.4;
        let color = colors[Math.floor(Math.random() * colors.length)];
        
        particles.push(new Particle(x, y, dx, dy, size, color));
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Clear canvas with slight trailing effect
    ctx.clearRect(0, 0, width, height);
    
    for (let a = 0; a < particles.length; a++) {
        particles[a].update();
        
        // Connect nearby particles
        for (let b = a; b < particles.length; b++) {
            let dx = particles[a].x - particles[b].x;
            let dy = particles[a].y - particles[b].y;
            let distance = dx * dx + dy * dy;
            
            // Connection threshold
            if (distance < (canvas.width/10) * (canvas.height/10)) {
                let opacityValue = 1 - (distance / 12000);
                // Draw connecting line
                ctx.strokeStyle = `rgba(138, 43, 226, ${opacityValue * 0.15})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
            }
        }
    }
}

// Start particle system
init();
animate();

// ==========================================
// Interactive 3D Card Hover Effect
// ==========================================
const card = document.querySelector('.glass-card');
const hero = document.querySelector('.hero-section');

// Apply tilt when mouse moves over hero section
hero.addEventListener('mousemove', (e) => {
    // Calculate rotation angles based on mouse position relative to center
    const xAxis = (window.innerWidth / 2 - e.pageX) / 40; // Max ~25deg rotation
    const yAxis = (window.innerHeight / 2 - e.pageY) / 40;
    
    // Apply transform (Y axis controls left/right tilt, X axis controls up/down tilt)
    card.style.transform = `translateY(0) rotateY(${-xAxis}deg) rotateX(${yAxis}deg)`;
});

// Remove transition for smooth immediate tracking
hero.addEventListener('mouseenter', () => {
    card.style.transition = 'none';
});

// Reset card position smoothly on mouse leave
hero.addEventListener('mouseleave', () => {
    card.style.transition = 'all 0.6s cubic-bezier(0.23, 1, 0.32, 1)';
    card.style.transform = 'translateY(20px) rotateY(0deg) rotateX(0deg)';
});
