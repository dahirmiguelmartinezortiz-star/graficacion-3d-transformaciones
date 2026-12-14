// ==============================================================================
// 1. CONFIGURACIÓN DEL CANVAS Y CENTRO DE PANTALLA
// ==============================================================================
const canvas = document.getElementById('lienzo3D');
const ctx = canvas.getContext('2d');
const CENTRO_X = canvas.width / 2;
const CENTRO_Y = canvas.height / 2;

// ==============================================================================
// 2. PARTE 1: DEFINICIÓN DE TODAS LAS PRIMITIVAS 3D (RÚBRICA)
// ==============================================================================
const primitivas = {
    piramide: {
        nombre: "Pirámide Cuadrada",
        stats: "5 Vértices | 8 Aristas",
        vertices: [
            { x: -75, y: -60, z: -75 },
            { x:  75, y: -60, z: -75 },
            { x:  75, y: -60, z:  75 },
            { x: -75, y: -60, z:  75 },
            { x:   0, y:  80, z:   0 }
        ],
        aristas: [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [0, 4], [1, 4], [2, 4], [3, 4]
        ],
        colorArista: '#818cf8',
        colorVertice: '#ffffff',
        colorHalo: 'rgba(99, 102, 241, 0.35)'
    },
    octaedro: {
        nombre: "Octaedro Regular",
        stats: "6 Vértices | 12 Aristas",
        vertices: [
            { x:   0, y:  95, z:   0 },
            { x:   0, y: -95, z:   0 },
            { x:  85, y:   0, z:   0 },
            { x:   0, y:   0, z:  85 },
            { x: -85, y:   0, z:   0 },
            { x:   0, y:   0, z: -85 }
        ],
        aristas: [
            [0, 2], [0, 3], [0, 4], [0, 5],
            [2, 3], [3, 4], [4, 5], [5, 2],
            [1, 2], [1, 3], [1, 4], [1, 5]
        ],
        colorArista: '#c084fc',
        colorVertice: '#ffffff',
        colorHalo: 'rgba(192, 132, 252, 0.35)'
    },
    prisma: {
        nombre: "Prisma Triangular",
        stats: "6 Vértices | 9 Aristas",
        vertices: [
            { x:   0, y: -70, z:  80 },
            { x:  70, y: -70, z: -60 },
            { x: -70, y: -70, z: -60 },
            { x:   0, y:  70, z:  80 },
            { x:  70, y:  70, z: -60 },
            { x: -70, y:  70, z: -60 }
        ],
        aristas: [
            [0, 1], [1, 2], [2, 0],
            [3, 4], [4, 5], [5, 3],
            [0, 3], [1, 4], [2, 5]
        ],
        colorArista: '#34d399',
        colorVertice: '#ffffff',
        colorHalo: 'rgba(52, 211, 153, 0.35)'
    },
    cubo: {
        nombre: "Cubo Canónico",
        stats: "8 Vértices | 12 Aristas",
        vertices: [
            { x: -75, y: -75, z: -75 }, { x:  75, y: -75, z: -75 },
            { x:  75, y:  75, z: -75 }, { x: -75, y:  75, z: -75 },
            { x: -75, y: -75, z:  75 }, { x:  75, y: -75, z:  75 },
            { x:  75, y:  75, z:  75 }, { x: -75, y:  75, z:  75 }
        ],
        aristas: [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7]
        ],
        colorArista: '#38bdf8',
        colorVertice: '#ffffff',
        colorHalo: 'rgba(56, 189, 248, 0.35)'
    }
};

let claveFigura = 'piramide';

// ==============================================================================
// 3. ESTADO DE CÁMARA (INTERACCIÓN CON MOUSE & SCROLL)
// ==============================================================================
const camara = {
    distancia: 500, // Zoom interactivo mediante rueda de mouse
    rotX: 0,        // Órbita Pitch de la cámara (Click Izq)
    rotY: 0,        // Órbita Yaw de la cámara (Click Izq)
    panX: 0,
    panY: 0
};

// ==============================================================================
// 4. PIPELINE DE TRANSFORMACIONES TRIDIMENSIONALES
// ==============================================================================
function transformarVertice3D(v, params) {
    let { tx, ty, tz, sx, sy, sz, rx, ry, rz, shxy, shxz } = params;

    let radX = rx * Math.PI / 180;
    let radY = ry * Math.PI / 180;
    let radZ = rz * Math.PI / 180;

    // 1. Escalamiento (S)
    let x1 = v.x * sx;
    let y1 = v.y * sy;
    let z1 = v.z * sz;

    // 2. Sesgado (Sh)
    let x2 = x1 + (shxy * y1) + (shxz * z1);
    let y2 = y1;
    let z2 = z1;

    // 3. Rotación en Eje X (Pitch de la figura)
    let x3 = x2;
    let y3 = y2 * Math.cos(radX) - z2 * Math.sin(radX);
    let z3 = y2 * Math.sin(radX) + z2 * Math.cos(radX);

    // 4. Rotación en Eje Y (Yaw de la figura)
    let x4 = x3 * Math.cos(radY) + z3 * Math.sin(radY);
    let y4 = y3;
    let z4 = -x3 * Math.sin(radY) + z3 * Math.cos(radY);

    // 5. Rotación en Eje Z (Roll de la figura)
    let x5 = x4 * Math.cos(radZ) - y4 * Math.sin(radZ);
    let y5 = x4 * Math.sin(radZ) + y4 * Math.cos(radZ);
    let z5 = z4;

    // 6. Traslación del modelo (T)
    let x6 = x5 + tx;
    let y6 = y5 + ty;
    let z6 = z5 + tz;

    // --- TRANSFORMACIÓN DE VISTA (CÁMARA: ROTACIÓN Y ÓRBITA) ---
    let camRadX = camara.rotX * Math.PI / 180;
    let camRadY = camara.rotY * Math.PI / 180;

    // Rotación de cámara en Y
    let cx1 = x6 * Math.cos(camRadY) + z6 * Math.sin(camRadY);
    let cy1 = y6;
    let cz1 = -x6 * Math.sin(camRadY) + z6 * Math.cos(camRadY);

    // Rotación de cámara en X
    let cx2 = cx1;
    let cy2 = cy1 * Math.cos(camRadX) - cz1 * Math.sin(camRadX);
    let cz2 = cy1 * Math.sin(camRadX) + cz1 * Math.cos(camRadX);

    return { x: cx2 + camara.panX, y: cy2 + camara.panY, z: cz2 };
}

// ==============================================================================
// 5. PROYECCIÓN PERSPECTIVA (3D A 2D) CON DISTANCIA DE CÁMARA DINÁMICA
// ==============================================================================
function proyectar3Da2D(v3d) {
    let zAjustado = v3d.z + camara.distancia;
    if (zAjustado < 1) zAjustado = 1;

    let factorProyeccion = camara.distancia / zAjustado;

    // Mapeo discreto invirtiendo el eje Y del canvas
    let x2d = CENTRO_X + (v3d.x * factorProyeccion);
    let y2d = CENTRO_Y - (v3d.y * factorProyeccion);

    return { x: x2d, y: y2d, factor: factorProyeccion };
}

// ==============================================================================
// 6. GESTIÓN Y SINCRONIZACIÓN DE ENTRADAS (SLIDERS <-> NÚMEROS MANUALES)
// ==============================================================================
const campos = ['tx', 'ty', 'tz', 'sx', 'sy', 'sz', 'rx', 'ry', 'rz', 'shxy', 'shxz'];

function sincronizarEntradas() {
    campos.forEach(campo => {
        const slider = document.getElementById(campo);
        const num = document.getElementById(`num_${campo}`);
        if (!slider || !num) return;

        // Modificación por slider actualiza campo numérico
        slider.addEventListener('input', () => {
            num.value = slider.value;
            renderizar();
        });

        // Modificación manual por número actualiza slider
        num.addEventListener('input', () => {
            let val = parseFloat(num.value);
            if (!isNaN(val)) {
                slider.value = val;
                renderizar();
            }
        });
    });
}

function leerParametro(id, valorDefecto) {
    const el = document.getElementById(`num_${id}`) || document.getElementById(id);
    return el ? parseFloat(el.value) : valorDefecto;
}

function asignarTexto(id, valor) {
    const el = document.getElementById(id);
    if (el) el.innerText = valor;
}

// ==============================================================================
// 7. BUCLE DE RENDERIZADO EN TIEMPO REAL
// ==============================================================================
function renderizar() {
    const params = {
        tx: leerParametro('tx', 0),
        ty: leerParametro('ty', 0),
        tz: leerParametro('tz', 0),
        sx: leerParametro('sx', 1),
        sy: leerParametro('sy', 1),
        sz: leerParametro('sz', 1),
        rx: leerParametro('rx', 20),
        ry: leerParametro('ry', 30),
        rz: leerParametro('rz', 0),
        shxy: leerParametro('shxy', 0),
        shxz: leerParametro('shxz', 0)
    };

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Ejes cartesianos discretos
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CENTRO_X, 0); ctx.lineTo(CENTRO_X, canvas.height);
    ctx.moveTo(0, CENTRO_Y); ctx.lineTo(canvas.width, CENTRO_Y);
    ctx.stroke();

    const figura = primitivas[claveFigura] || primitivas.piramide;
    asignarTexto('badgeFigura', figura.nombre);
    asignarTexto('badgeStats', figura.stats);

    // Pipeline
    let verticesTransformados = figura.vertices.map(v => transformarVertice3D(v, params));
    let vertices2D = verticesTransformados.map(proyectar3Da2D);

    const escalaPromedio = (params.sx + params.sy + params.sz) / 3;
    const grosorArista = Math.max(1.2, Math.min(5.5, 2.0 * escalaPromedio));

    // Renderizar aristas
    ctx.strokeStyle = figura.colorArista;
    ctx.lineWidth = grosorArista;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let arista of figura.aristas) {
        let p1 = vertices2D[arista[0]];
        let p2 = vertices2D[arista[1]];
        if (p1 && p2) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
        }
    }

    // Renderizar vértices
    const radioVertice = Math.max(3, Math.min(7.5, 4.2 * escalaPromedio));
    for (let p of vertices2D) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radioVertice + 2.5, 0, Math.PI * 2);
        ctx.fillStyle = figura.colorHalo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, radioVertice, 0, Math.PI * 2);
        ctx.fillStyle = figura.colorVertice;
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

// ==============================================================================
// 8. INTERACCIÓN CON MOUSE: SCROLL (ZOOM), CLIC IZQ (CÁMARA), CLIC DER (FIGURA)
// ==============================================================================
let clickPresionado = null; // 0: Izquierdo, 2: Derecho
let ultimoMouseX = 0;
let ultimoMouseY = 0;

// Evitar menú contextual con clic derecho sobre el canvas
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// Scroll de mouse para zoom de cámara
canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    // Ajustar distancia de la cámara con límites saludables
    camara.distancia += e.deltaY * 0.5;
    if (camara.distancia < 150) camara.distancia = 150;
    if (camara.distancia > 1600) camara.distancia = 1600;
    renderizar();
}, { passive: false });

// Iniciar arrastre
canvas.addEventListener('mousedown', (e) => {
    clickPresionado = e.button;
    ultimoMouseX = e.clientX;
    ultimoMouseY = e.clientY;
});

// Detener arrastre
window.addEventListener('mouseup', () => {
    clickPresionado = null;
});

// Arrastre del mouse
canvas.addEventListener('mousemove', (e) => {
    if (clickPresionado === null) return;

    let deltaX = e.clientX - ultimoMouseX;
    let deltaY = e.clientY - ultimoMouseY;
    ultimoMouseX = e.clientX;
    ultimoMouseY = e.clientY;

    if (clickPresionado === 0) {
        // Clic Izquierdo: Mover solamente la cámara (Orbitar vista)
        camara.rotY += deltaX * 0.5;
        camara.rotX -= deltaY * 0.5;
        renderizar();
    } else if (clickPresionado === 2) {
        // Clic Derecho: Mover solamente la figura (Traslación modelo Tx, Ty)
        const sliderTx = document.getElementById('tx');
        const numTx = document.getElementById('num_tx');
        const sliderTy = document.getElementById('ty');
        const numTy = document.getElementById('num_ty');

        let nuevoTx = parseFloat(sliderTx.value) + deltaX;
        let nuevoTy = parseFloat(sliderTy.value) - deltaY; // Invertir delta Y para concordancia espacial

        // Clamping a [-400, 400]
        nuevoTx = Math.max(-400, Math.min(400, nuevoTx));
        nuevoTy = Math.max(-400, Math.min(400, nuevoTy));

        sliderTx.value = nuevoTx;
        numTx.value = nuevoTx;
        sliderTy.value = nuevoTy;
        numTy.value = nuevoTy;

        renderizar();
    }
});

// Restablecer cámara
const btnReset = document.getElementById('btnResetCamara');
if (btnReset) {
    btnReset.addEventListener('click', () => {
        camara.distancia = 500;
        camara.rotX = 0;
        camara.rotY = 0;
        camara.panX = 0;
        camara.panY = 0;
        campos.forEach(c => {
            const defVal = (c === 'sx' || c === 'sy' || c === 'sz') ? 1.0 : (c === 'rx' ? 20 : (c === 'ry' ? 30 : 0));
            const s = document.getElementById(c);
            const n = document.getElementById(`num_${c}`);
            if (s) s.value = defVal;
            if (n) n.value = defVal;
        });
        renderizar();
    });
}

// ==============================================================================
// 9. RETO: AUTO-ROTACIÓN CONTINUA CON requestAnimationFrame
// ==============================================================================
let animacionId = null;
let autoRotando = false;
const btnAutoRotacion = document.getElementById('btnAutoRotacion');
const sliderRy = document.getElementById('ry');
const numRy = document.getElementById('num_ry');

function pasoAutoRotacion() {
    if (!autoRotando) return;

    if (sliderRy) {
        let valor = parseFloat(sliderRy.value) + 1;
        if (valor > 180) valor = -180;
        sliderRy.value = valor;
        if (numRy) numRy.value = valor;
    }

    renderizar();
    animacionId = requestAnimationFrame(pasoAutoRotacion);
}

if (btnAutoRotacion) {
    btnAutoRotacion.addEventListener('click', () => {
        autoRotando = !autoRotando;
        if (autoRotando) {
            btnAutoRotacion.innerText = '⏸ Detener Auto-Rotación';
            btnAutoRotacion.classList.add('activo');
            animacionId = requestAnimationFrame(pasoAutoRotacion);
        } else {
            btnAutoRotacion.innerText = '▶ Iniciar Auto-Rotación (Yaw)';
            btnAutoRotacion.classList.remove('activo');
            if (animacionId) cancelAnimationFrame(animacionId);
        }
    });
}

// Selector de figura
const selector = document.getElementById('selectorFigura');
if (selector) {
    selector.addEventListener('change', (e) => {
        claveFigura = e.target.value;
        renderizar();
    });
}

// Inicialización
sincronizarEntradas();
renderizar();