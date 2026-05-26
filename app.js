// app.js
let estActual = 0; // Cambiado a 0, 1 y 2 para coincidir con tu JSON
let rondActual = 0;
let bancoPreguntasCompleto = [];
let preguntasEstacionActual = [];
let bloqueandoOpciones = false;

const nombresEstaciones = {
    0: "Estación 1: Nivel Básico",
    1: "Estación 2: Nivel Intermedio",
    2: "Estación 3: Nivel Avanzado"
};

function mezclarArreglo(arreglo) {
    for (let i = arreglo.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arreglo[i], arreglo[j]] = [arreglo[j], arreglo[i]];
    }
    return arreglo;
}

// AQUÍ ESTÁ LA CONFIGURACIÓN QUE LEE EL JSON AUTOMÁTICAMENTE
window.onload = function() {
    fetch('questions.json')
        .then(response => {
            if (!response.ok) throw new Error("No se encontró el archivo questions.json");
            return response.json();
        })
        .then(data => {
            bancoPreguntasCompleto = data;
            const btnStart = document.getElementById("btn-start");
            btnStart.innerText = "COMENZAR";
            btnStart.disabled = false;
            btnStart.style.opacity = "1";
            btnStart.style.cursor = "pointer";
        })
        .catch(error => {
            console.error("Error cargando el JSON:", error);
            document.getElementById("btn-start").innerText = "Error al cargar cuestionario";
        });
};

function cambiarPantalla(idPantalla) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(idPantalla).classList.add('active');
}

function iniciarJuego() {
    estActual = 0;
    prepararEstacion();
    cambiarPantalla('screen-quiz');
}

function prepararEstacion() {
    rondActual = 0;
    
    let rawFiltradas = bancoPreguntasCompleto.filter(p => parseInt(p.estacion) === estActual);
    
    preguntasEstacionActual = rawFiltradas.map(p => {
        const claveCorrectaColumna = p["Opción Correcta"]; 
        const textoRespuestaCorrecta = p[claveCorrectaColumna]; 

        let listaOpciones = [p["Opción A"], p["Opción B"], p["Opción C"], p["Opción D"]].filter(o => o !== undefined && o !== "");

        return {
            pregunta: p["Enunciado de la Pregunta"],
            opciones: listaOpciones,
            correcta: textoRespuestaCorrecta
        };
    });

    mezclarArreglo(preguntasEstacionActual);
    cargarPregunta();
}

function cargarPregunta() {
    bloqueandoOpciones = false;
    document.getElementById("feedback").innerText = "";
    
    const dataPregunta = preguntasEstacionActual[rondActual];

    document.getElementById("station-tag").innerText = nombresEstaciones[estActual];
    document.getElementById("question").innerText = dataPregunta.pregunta;
    
    for (let i = 0; i < 3; i++) {
        const dot = document.getElementById(`dot-${i}`);
        dot.className = "dot";
        if (i < rondActual) dot.classList.add("correct");
        else if (i === rondActual) dot.classList.add("active");
    }

    let opcionesMezcladas = [...dataPregunta.opciones];
    mezclarArreglo(opcionesMezcladas);

    const contenedorOpciones = document.getElementById("options");
    contenedorOpciones.innerHTML = "";

    opcionesMezcladas.forEach((opcion) => {
        const boton = document.createElement("button");
        boton.className = "option-btn";
        boton.innerText = opcion;
        boton.onclick = (e) => procesarRespuesta(opcion, e.target);
        contenedorOpciones.appendChild(boton);
    });
}

function procesarRespuesta(opcionSeleccionada, botonElemento) {
    if (bloqueandoOpciones) return;
    bloqueandoOpciones = true;

    const respuestaCorrectaText = preguntasEstacionActual[rondActual].correcta;
    const feedbackDiv = document.getElementById("feedback");

    if (opcionSeleccionada === respuestaCorrectaText) {
        botonElemento.classList.add("success-blink");
        feedbackDiv.innerText = "¡Excelente! Respuesta correcta.";
        feedbackDiv.style.color = "#28a745";

        setTimeout(() => {
            rondActual++;
            if (rondActual > 2) {
                estActual++;
                if (estActual > 2) {
                    mostrarPantallaVictoriaFinal();
                } else {
                    prepararEstacion();
                }
            } else {
                cargarPregunta();
            }
        }, 1200);

    } else {
        botonElemento.classList.add("error-blink");
        feedbackDiv.innerText = "Incorrecto. Reiniciando estación...";
        feedbackDiv.style.color = "#dc3545";

        document.querySelectorAll(".option-btn").forEach(btn => {
            if (btn.innerText === respuestaCorrectaText) {
                btn.classList.add("success-blink");
            }
        });

        setTimeout(() => {
            prepararEstacion(); 
        }, 2000);
    }
}

function mostrarPantallaVictoriaFinal() {
    document.querySelector('.game-container').style.display = 'none';
    document.getElementById('final-victory-screen').style.display = 'flex';
}

function entregarPremio() {
    const finalVictory = document.getElementById('final-victory-screen');
    if(!document.getElementById('incentivo-tag')) {
        const aviso = document.createElement('div');
        aviso.id = "incentivo-tag";
        aviso.innerText = "🎁 ¡Código de Premio Confirmado! Acércate con los organizadores de la Subdirección.";
        aviso.style.color = "#ffcc00";
        aviso.style.marginTop = "25px";
        aviso.style.fontSize = "1.3rem";
        aviso.style.fontWeight = "bold";
        finalVictory.appendChild(aviso);
    }
}