// 🧪 FUNCIÓN PARA PRUEBAS - Descomentar para resetear el bloqueo
function resetearBloqueo() {
    localStorage.removeItem('sanValentinNo');
    console.log('🧪 Bloqueo reseteado - puedes probar de nuevo');
}

// Llamarla cuando quieras resetear
//resetearBloqueo(); // Descomentar para limpiar

// Elementos del DOM
const paginaPrincipal = document.getElementById('pagina-principal');
const paginaSi = document.getElementById('pagina-si');
const paginaNo = document.getElementById('pagina-no');
const pantallaBloqueo = document.getElementById('pantalla-bloqueo');
const body = document.body;

const btnSi = document.getElementById('btn-si');
const btnNo = document.getElementById('btn-no');
const contadorClicsDiv = document.getElementById('contador-clics');
const contadorSpan = document.getElementById('contador');
const buttonsContainer = document.querySelector('.buttons');

// Variables de estado
let opcionElegida = false;
let clicsNo = 0;
const MAX_CLICS_NO = 5;
let temporizadorActivo = null;
const NO_KEY = 'sanValentinNo';

// Función para mover el botón NO sin tapar al botón SÍ
function moverBotonNo() {
    const contenedor = buttonsContainer;
    const contenedorRect = contenedor.getBoundingClientRect();
    const botonRect = btnNo.getBoundingClientRect();
    const botonSiRect = btnSi.getBoundingClientRect();
    
    // Calcular límites DENTRO del contenedor
    const minX = 0;
    const maxX = Math.max(0, contenedorRect.width - botonRect.width);
    const minY = 0;
    const maxY = Math.max(0, contenedorRect.height - botonRect.height);
    
    // Área del botón SÍ (con un margen de seguridad)
    const zonaSi = {
        xMin: 0,
        xMax: botonSiRect.width + 20, // +20px de margen
        yMin: 0,
        yMax: botonSiRect.height + 20 // +20px de margen
    };
    
    let nuevaX, nuevaY;
    let intentos = 0;
    const maxIntentos = 100; // Evitar bucle infinito
    
    // Buscar una posición que no se superponga con el botón SÍ
    do {
        nuevaX = Math.random() * maxX;
        nuevaY = Math.random() * maxY;
        intentos++;
        
        // Si no encontramos posición después de muchos intentos, ponerlo en la derecha
        if (intentos > maxIntentos) {
            nuevaX = maxX - 10; // Esquina inferior derecha
            nuevaY = maxY - 10;
            break;
        }
    } while (
        // Verificar si la nueva posición se superpone con el área del botón SÍ
        nuevaX < zonaSi.xMax && 
        nuevaX + botonRect.width > zonaSi.xMin &&
        nuevaY < zonaSi.yMax && 
        nuevaY + botonRect.height > zonaSi.yMin
    );
    
    // Aplicar nueva posición
    btnNo.style.position = 'absolute';
    btnNo.style.left = nuevaX + 'px';
    btnNo.style.top = nuevaY + 'px';
    btnNo.style.right = 'auto';
    
    // El botón SÍ se mantiene FIJO en la izquierda
    btnSi.style.position = 'absolute';
    btnSi.style.left = '0px';
    btnSi.style.top = '0px';
    btnSi.style.right = 'auto';
    
    // Añadir animación de rebote
    btnNo.style.transform = 'scale(1.2)';
    setTimeout(() => {
        btnNo.style.transform = 'scale(1)';
    }, 200);
}

// Función para posicionar botón NO en la derecha (posición inicial)
function posicionarBotonNoInicial() {
    btnNo.style.position = 'absolute';
    btnNo.style.left = 'auto';
    btnNo.style.right = '0px';
    btnNo.style.top = '0px';
    
    btnSi.style.position = 'absolute';
    btnSi.style.left = '0px';
    btnSi.style.top = '0px';
}

// Verificar si ya había elegido NO antes
function verificarEstadoAnterior() {
    const eleccionAnterior = localStorage.getItem(NO_KEY);
    if (eleccionAnterior === 'true') {
        paginaPrincipal.classList.add('oculto');
        pantallaBloqueo.classList.remove('oculto');
        body.classList.add('bloqueado');
        body.style.background = '#1a1a1a';
        opcionElegida = true;
        return true;
    }
    return false;
}

// Función para redirigir al NO
function redirigirNo() {
    localStorage.setItem(NO_KEY, 'true');
    
    opcionElegida = true;
    
    paginaPrincipal.classList.add('oculto');
    paginaNo.classList.remove('oculto');
    
    body.style.background = 'linear-gradient(135deg, #666, #999)';
    
    let segundosRestantes = 3;
    
    temporizadorActivo = setInterval(() => {
        segundosRestantes--;
        if (contadorSpan) contadorSpan.textContent = segundosRestantes;
        
        if (segundosRestantes <= 0) {
            clearInterval(temporizadorActivo);
            
            paginaNo.classList.add('oculto');
            pantallaBloqueo.classList.remove('oculto');
            body.classList.add('bloqueado');
            body.style.background = '#1a1a1a';
        }
    }, 1000);
}

// Evento para el botón SÍ
btnSi.addEventListener('click', () => {
    if (!opcionElegida && !verificarEstadoAnterior()) {
        opcionElegida = true;
        
        if (temporizadorActivo) {
            clearInterval(temporizadorActivo);
        }
        
        paginaPrincipal.classList.add('oculto');
        paginaSi.classList.remove('oculto');
        
        body.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        
        localStorage.removeItem(NO_KEY);
    }
});

// Evento para el botón NO
btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    
    if (verificarEstadoAnterior()) return;
    
    if (!opcionElegida) {
        clicsNo++;
        
        if (clicsNo < MAX_CLICS_NO) {
            // Mover el botón sin tapar al SÍ
            moverBotonNo();
            
            const clicsRestantes = MAX_CLICS_NO - clicsNo;
            contadorClicsDiv.textContent = `⚠️ Te quedan ${clicsRestantes} clics ⚠️`;
            contadorClicsDiv.classList.remove('oculto');
            
            if (window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate(50);
            }
        }
        
        if (clicsNo === MAX_CLICS_NO) {
            contadorClicsDiv.classList.add('oculto');
            redirigirNo();
        }
    }
});

// Ajustar al redimensionar la ventana
window.addEventListener('resize', () => {
    if (!opcionElegida) {
        if (clicsNo === 0) {
            posicionarBotonNoInicial();
        } else if (clicsNo > 0 && clicsNo < MAX_CLICS_NO) {
            // Reubicar el botón NO sin tapar al SÍ
            moverBotonNo();
        }
        
        // Asegurar que el botón SÍ siga en su lugar
        btnSi.style.left = '0px';
        btnSi.style.top = '0px';
    }
});

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    verificarEstadoAnterior();
    posicionarBotonNoInicial();
    
    document.addEventListener('touchmove', (e) => {
        if (e.scale !== 1) e.preventDefault();
    }, { passive: false });
    
    history.pushState(null, null, location.href);
});

// Prevenir retroceso
window.addEventListener('popstate', () => {
    if (opcionElegida || localStorage.getItem(NO_KEY) === 'true') {
        history.pushState(null, null, location.href);
    }
});

// Prevenir menú contextual
document.addEventListener('contextmenu', (e) => {
    if (!pantallaBloqueo.classList.contains('oculto') || localStorage.getItem(NO_KEY) === 'true') {
        e.preventDefault();
        return false;
    }
});

// Prevenir teclas de acceso rápido
document.addEventListener('keydown', (e) => {
    if (!pantallaBloqueo.classList.contains('oculto') || localStorage.getItem(NO_KEY) === 'true') {
        if (e.key === 'F5' || (e.ctrlKey && e.key === 'r') || 
            (e.ctrlKey && e.shiftKey && e.key === 'I')) {
            e.preventDefault();
        }
    }

});
