const URL_APPS_SCRIPT = 'https://script.google.com/macros/s/AKfycbzO4jDh-I9HPX0fLsNlwsfmQ7SguRLodJhaAOdbFIJF-axvipq4anjI00uhgqSshffO/exec';

let baseDeDatos = { pjud4_2: [], pjud5: [] };
let seccionActiva = 'pjud4_2'; 

// Función para simular la secuencia de carga de la Consulta de Equipos
async function ejecutarPantallaCarga() {
    const barra = document.getElementById('progress-bar');
    const textoProgreso = document.getElementById('progress-text');
    const estado = document.getElementById('status-text');
    
    // Paso 1: Conectando (0 a 30%)
    barra.style.width = '30%';
    textoProgreso.textContent = '30%';
    document.getElementById('check-1').classList.add('done');
    estado.textContent = 'Leyendo carpetas de Drive...';
    
    try {
        // Hacemos la petición real a Drive
        const respuesta = await fetch(URL_APPS_SCRIPT);
        baseDeDatos = await respuesta.json();
        
        // Paso 2: Datos obtenidos (30 a 70%)
        barra.style.width = '70%';
        textoProgreso.textContent = '70%';
        document.getElementById('check-2').classList.add('done');
        estado.textContent = 'Renderizando documentos...';
        
        // Cargar primera pestaña
        document.querySelector('.tab-btn').click(); 
        
        // Paso 3: Finalizando (70 a 100%)
        setTimeout(() => {
            barra.style.width = '100%';
            textoProgreso.textContent = '100%';
            document.getElementById('check-3').classList.add('done');
            estado.textContent = '¡Sistema listo!';
            
            // Ocultar pantalla
            setTimeout(() => {
                const pantallaCarga = document.getElementById('loading-screen');
                pantallaCarga.style.opacity = '0';
                setTimeout(() => pantallaCarga.style.display = 'none', 600);
            }, 500);
        }, 500);

    } catch (error) {
        console.error('Error:', error);
        estado.textContent = 'Error al conectar con Drive.';
        estado.style.color = '#dc3545'; // Rojo de error
        document.querySelector('.gear-icon').style.animation = 'none';
    }
}

function cargarSeccion(seccionId) {
    seccionActiva = seccionId; 
    
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');

    document.getElementById('buscador').value = '';

    const visor = document.getElementById('visor-pdf');
    visor.innerHTML = '<p class="empty-state">Seleccione un procedimiento del panel lateral.</p>';

    renderizarLista(baseDeDatos[seccionId]);
}

function renderizarLista(documentos) {
    const listaDocs = document.getElementById('lista-documentos');
    listaDocs.innerHTML = ''; 

    if (!documentos || documentos.length === 0) {
        listaDocs.innerHTML = '<li class="doc-item" style="cursor:default; justify-content:center; border: none; background: transparent; color: #777;">Sin registros encontrados.</li>';
        return;
    }

    documentos.forEach((doc) => {
        const li = document.createElement('li');
        li.className = 'doc-item';
        li.textContent = doc.nombre;
        li.onclick = () => mostrarPDF(doc.url, li);
        listaDocs.appendChild(li);
    });
}

function filtrarProcedimientos() {
    const textoBusqueda = document.getElementById('buscador').value.toLowerCase();
    const documentosDeLaSeccion = baseDeDatos[seccionActiva] || [];
    
    const documentosFiltrados = documentosDeLaSeccion.filter(doc => 
        doc.nombre.toLowerCase().includes(textoBusqueda)
    );
    
    renderizarLista(documentosFiltrados);
}

function mostrarPDF(url, elemento) {
    document.querySelectorAll('.doc-item').forEach(item => item.classList.remove('active'));
    elemento.classList.add('active');

    const visor = document.getElementById('visor-pdf');
    visor.innerHTML = `<iframe src="${url}" allow="autoplay"></iframe>`;
}

// Iniciar aplicación
window.onload = ejecutarPantallaCarga;