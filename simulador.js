// ============================================
// SIMULADOR DE ATAQUES WINDOWS - VERSIÓN AVANZADA
// Para usuarios con conocimientos de ciberseguridad
// ============================================

// ========== DOCUMENTACIÓN TÉCNICA (Para consultar antes de jugar) ==========
const technicalDocs = {
    // Guía de Ataques
    attacks: {
        keylogger: {
            name: "Keylogger",
            description: "Software que registra cada tecla presionada en el sistema.",
            technical_details: "Los keyloggers pueden ser hardware (dispositivos USB) o software (drivers maliciosos). Se ejecutan en segundo plano y pueden capturar contraseñas, mensajes y datos sensibles.",
            detection_methods: [
                "Monitoreo de procesos sospechosos en Task Manager",
                "Análisis de conexiones de red salientes",
                "Escaneo con antivirus actualizado",
                "Uso de anti-keyloggers especializados"
            ],
            prevention: [
                "Usar antivirus actualizado",
                "No ejecutar archivos desconocidos",
                "Usar teclado virtual para datos sensibles",
                "Mantener sistema operativo actualizado"
            ],
            commands: "tasklist | findstr /i \"keylog\"\nnetstat -an | findstr \"ESTABLISHED\""
        },
        ransomware: {
            name: "Ransomware",
            description: "Malware que cifra archivos y exige rescate económico.",
            technical_details: "Utiliza cifrado asimétrico (RSA/AES) para bloquear archivos. Se propaga por correos, vulnerabilidades o RDP. Las variantes modernas eliminan copias de sombra.",
            detection_methods: [
                "Monitoreo de cambios masivos en archivos",
                "Detección de procesos con alto uso de CPU",
                "Análisis de extensiones de archivo modificadas",
                "Alertas de ransomware behavior"
            ],
            prevention: [
                "Backups 3-2-1 (3 copias, 2 medios, 1 offline)",
                "Desactivar RDP si no es necesario",
                "Filtros de ejecución de macros",
                "Principio de mínimo privilegio"
            ],
            commands: "vssadmin list shadows\nwmic shadowcopy delete\nGet-ScheduledTask | Where State -eq 'Running'"
        },
        backdoor: {
            name: "Backdoor / Puerta Trasera",
            description: "Mecanismo que evade autenticación para acceso remoto.",
            technical_details: "Puede ser un servicio oculto, scheduled task, o reverse shell. Utiliza puertos dinámicos y técnicas de evasión como domain fronting.",
            detection_methods: [
                "Análisis de conexiones salientes inusuales",
                "Revisión de servicios y tareas programadas",
                "Monitoreo de registros de eventos",
                "Análisis de tráfico de red"
            ],
            prevention: [
                "Firewall de aplicación",
                "Monitoreo de conexiones salientes",
                "Actualizaciones de seguridad",
                "Auditoría de servicios"
            ],
            commands: "netstat -anob\nschtasks /query /fo LIST /v\nGet-Service | Where Status -eq 'Running'"
        },
        privilege_escalation: {
            name: "Elevación de Privilegios",
            description: "Técnica para obtener permisos de administrador.",
            technical_details: "Explota vulnerabilidades como DLL hijacking, service misconfigurations, token impersonation, o kernel exploits. Común en Windows con UAC bypass.",
            detection_methods: [
                "Monitoreo de cambios en privilegios",
                "Análisis de eventos de seguridad (ID 4672, 4673)",
                "Revisión de servicios con permisos débiles",
                "Auditoría de tareas programadas"
            ],
            prevention: [
                "Configuración UAC al máximo",
                "Eliminar usuarios innecesarios",
                "Auditar permisos de servicios",
                "Aplicar parches de seguridad"
            ],
            commands: "whoami /priv\nicacls C:\\Windows\\System32\\* | findstr \"BUILTIN\\Users\"\nGet-LocalGroupMember Administrators"
        },
        dll_injection: {
            name: "Inyección DLL",
            description: "Inserta código malicioso en procesos legítimos.",
            technical_details: "Usa APIs como CreateRemoteThread, SetWindowsHookEx, o QueueUserAPC. Permite ejecutar malware dentro de procesos confiables como explorer.exe o svchost.exe.",
            detection_methods: [
                "Monitoreo de llamadas a API sospechosas",
                "Análisis de módulos cargados en procesos",
                "Detección de inyección de código",
                "Análisis de memoria"
            ],
            prevention: [
                "ASLR y DEP activados",
                "Control de integridad de procesos",
                "Antivirus con detección de inyección",
                "Windows Defender Application Control"
            ],
            commands: "tasklist /m\nGet-Process | Select-Object -ExpandProperty Modules\nListdlls.exe (de Sysinternals)"
        }
    },
    
    // Guía de Comandos PowerShell para Defensa
    powershell_commands: {
        "Detectar procesos maliciosos": "Get-Process | Where-Object {$_.CPU -gt 50 -or $_.WorkingSet -gt 500MB}",
        "Listar conexiones de red": "Get-NetTCPConnection | Where-Object {$_.State -eq 'Established'}",
        "Revisar tareas programadas": "Get-ScheduledTask | Where-Object {$_.State -eq 'Running'}",
        "Auditar servicios": "Get-Service | Where-Object {$_.Status -eq 'Running'}",
        "Ver usuarios locales": "Get-LocalUser | Where-Object {$_.Enabled -eq $true}",
        "Revisar eventos de seguridad": "Get-WinEvent -FilterHashtable @{LogName='Security'; ID=4624} -MaxEvents 10",
        "Analizar inicio automático": "Get-CimInstance Win32_StartupCommand",
        "Listar puertos abiertos": "netstat -an | findstr LISTENING"
    },
    
    // Matriz MITRE ATT&CK (Para referencia avanzada)
    mitre_techniques: {
        "T1055": "Inyección de Proceso (Process Injection)",
        "T1059": "Ejecución de Comandos y Scripting",
        "T1078": "Cuentas Válidas",
        "T1110": "Ataques de Fuerza Bruta",
        "T1136": "Creación de Cuenta",
        "T1140": "Ofuscación de Archivos",
        "T1204": "Ejecución de Usuario",
        "T1218": "Utilidades de Sistema",
        "T1547": "Persistencia a través de Registro",
        "T1566": "Phishing"
    }
};

// ========== TIPOS DE ATAQUES AVANZADOS ==========
const advancedAttacks = [
    { 
        id: "keylogger", 
        name: "KEYLOGGER", 
        icon: "⌨️", 
        title: "Detección de Keylogger",
        message: "Se ha detectado un proceso sospechoso 'logkeysvc.exe' en segundo plano. Consume 15% CPU y tiene conexiones salientes al puerto 4444.",
        technical_details: "El keylogger usa técnicas de hooking a nivel de kernel. Se ejecuta como servicio oculto.",
        options: [
            { text: "🔍 Analizar con Process Explorer", correct: true, feedback: "¡Correcto! Detectaste el proceso malicioso y lo terminaste. +50 XP", technical_note: "Usaste 'taskkill /F /IM logkeysvc.exe'" },
            { text: "❌ Ignorar y continuar", correct: false, feedback: "¡Error! El keylogger capturó tus credenciales bancarias. -30 XP", technical_note: "Nunca ignores procesos sospechosos con conexiones de red" },
            { text: "📝 Usar on-screen keyboard", correct: false, feedback: "¡Error! El keylogger opera a nivel de kernel y aún captura las teclas virtuales.", technical_note: "Los keyloggers avanzados capturan también teclados virtuales" },
            { text: "🛡️ Ejecutar antivirus completo", correct: true, feedback: "¡Correcto! Antivirus detectó y eliminó el keylogger. +50 XP", technical_note: "El antivirus encontró la firma 'Win32/Keylogger.A'" }
        ], 
        reward: 50,
        difficulty: "medium"
    },
    { 
        id: "ransomware", 
        name: "RANSOMWARE", 
        icon: "🔒", 
        title: "Alerta de Ransomware",
        message: "Se están cifrando archivos con extensión .encrypted. Proceso 'wannacry.exe' consume 90% CPU. Se detectó conexión a C2 en 185.130.5.253",
        technical_details: "Ransomware tipo 'WannaCry' usando vulnerabilidad EternalBlue. Cifrado AES-128 + RSA-2048.",
        options: [
            { text: "🛡️ Aislar equipo y ejecutar backup", correct: true, feedback: "¡Correcto! Backup restaurado exitosamente. +75 XP", technical_note: "Usaste backup offline. El ransomware no afectó tus copias." },
            { text: "💰 Pagar rescate en Bitcoin", correct: false, feedback: "¡Error! Pagaste pero no recuperaste archivos. -50 XP", technical_note: "Nunca pagar rescates. El 20% no devuelve archivos." },
            { text: "🔌 Desconectar equipo inmediatamente", correct: true, feedback: "¡Correcto! Desconectaste a tiempo. +60 XP", technical_note: "Aislamiento rápido evitó propagación en la red." },
            { text: "💻 Intentar descifrar manualmente", correct: false, feedback: "¡Error! El cifrado es imposible de romper sin clave privada.", technical_note: "RSA-2048 es militarmente irrompible actualmente." }
        ], 
        reward: 75,
        difficulty: "hard"
    },
    { 
        id: "backdoor", 
        name: "BACKDOOR", 
        icon: "🚪", 
        title: "Puerta Trasera Detectada",
        message: "Conexión reverse shell activa en puerto 443. Proceso 'svchost.exe' con hash MD5 anómalo. Escaneo muestra comunicación con C2 en 45.33.22.11",
        technical_details: "Reverse shell usando DNS tunneling para evadir firewalls. Persistencia vía scheduled task.",
        options: [
            { text: "🔒 Bloquear IP y eliminar tarea programada", correct: true, feedback: "¡Correcto! Bloqueaste la backdoor. +100 XP", technical_note: "Usaste 'netsh advfirewall firewall add rule name=\"Block C2\" dir=out remoteip=45.33.22.11 action=block'" },
            { text: "🌐 Permitir conexión para investigar", correct: false, feedback: "¡Error! El atacante descargó más malware. -40 XP", technical_note: "Nunca permitas conexiones sospechosas en producción." },
            { text: "📧 Notificar al equipo de seguridad", correct: true, feedback: "¡Correcto! El equipo aisló la amenaza. +80 XP", technical_note: "Respuesta coordinada es más efectiva." },
            { text: "🔄 Reiniciar el equipo", correct: false, feedback: "¡Error! La backdoor persistió tras reinicio. -30 XP", technical_note: "Las backdoors usan persistencia en registro o tareas." }
        ], 
        reward: 100,
        difficulty: "hard"
    },
    { 
        id: "privilege_escalation", 
        name: "ELEVACIÓN PRIVILEGIOS", 
        icon: "👑", 
        title: "Intento de Elevación",
        message: "Usuario 'Guest' ejecutando 'whoami /priv' y 'SeTakeOwnershipPrivilege' habilitado. Intento de exploit PrintNightmare detectado.",
        technical_details: "Explotando CVE-2021-1675 (PrintNightmare) para elevar privilegios. Permite ejecutar código como SYSTEM.",
        options: [
            { text: "🔐 Instalar parche de seguridad KB5005010", correct: true, feedback: "¡Correcto! Parche aplicado, vulnerabilidad cerrada. +85 XP", technical_note: "Parche crítico para PrintNightmare instalado." },
            { text: "✅ Permitir la operación", correct: false, feedback: "¡Error! Usuario Guest obtuvo privilegios SYSTEM. -60 XP", technical_note: "Nunca permitas elevación de privilegios inesperada." },
            { text: "🛡️ Deshabilitar servicio Print Spooler", correct: true, feedback: "¡Correcto! Servicio detenido, exploit bloqueado. +90 XP", technical_note: "Deshabilitar servicios no esenciales reduce superficie de ataque." },
            { text: "👤 Eliminar usuario Guest", correct: false, feedback: "¡Error! El atacante ya escaló privilegios antes de eliminarlo.", technical_note: "Eliminar usuario no detiene proceso ya en ejecución." }
        ], 
        reward: 85,
        difficulty: "hard"
    },
    { 
        id: "dll_injection", 
        name: "INYECCIÓN DLL", 
        icon: "📦", 
        title: "Inyección DLL Detectada",
        message: "Explorer.exe cargó módulo 'malware.dll' no firmado. Se detectó llamada a CreateRemoteThread. Técnica de inyección Reflective DLL.",
        technical_details: "Inyección reflective DLL que no toca disco. Usa ROP chains para evadir EDR.",
        options: [
            { text: "🛡️ Terminar proceso explorer y reiniciar", correct: true, feedback: "¡Correcto! El malware fue eliminado. +90 XP", technical_note: "Reiniciar explorer.exe limpia la inyección." },
            { text: "🚀 Ejecutar el proceso inyectado", correct: false, feedback: "¡Error! El malware obtuvo control del sistema. -50 XP", technical_note: "Nunca ejecutes archivos inyectados sospechosos." },
            { text: "📁 Mover la DLL a cuarentena", correct: false, feedback: "¡Error! La DLL ya estaba cargada en memoria.", technical_note: "La inyección ocurre en RAM, mover el archivo no ayuda." },
            { text: "🔍 Analizar con Process Hacker", correct: true, feedback: "¡Correcto! Detectaste el módulo malicioso y lo descargaste. +95 XP", technical_note: "Process Hacker permite ver módulos inyectados en procesos." }
        ], 
        reward: 90,
        difficulty: "expert"
    },
    { 
        id: "credential_dumping", 
        name: "CREDENTIAL DUMPING", 
        icon: "🔑", 
        title: "Volcado de Credenciales",
        message: "Proceso 'lsass.exe' está siendo accedido por 'mimikatz.exe'. Se detectó intento de volcado de hashes NTLM.",
        technical_details: "Mimikatz usando 'sekurlsa::logonpasswords' para extraer credenciales en texto plano. Ataque post-explotación común.",
        options: [
            { text: "🛡️ Terminar mimikatz y rotar contraseñas", correct: true, feedback: "¡Correcto! Contraseñas rotadas, hashes inválidos. +110 XP", technical_note: "Rota contraseñas inmediatamente después de un credential dumping." },
            { text: "🔒 Bloquear acceso a LSASS", correct: true, feedback: "¡Correcto! Configuraste Protected Process Light (PPL). +100 XP", technical_note: "Usa 'Set-ItemProperty -Path HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa -Name RunAsPPL -Value 1'" },
            { text: "✅ Ignorar el acceso", correct: false, feedback: "¡Error! El atacante tiene todos los hashes. -70 XP", technical_note: "Mimikatz puede extraer contraseñas en texto plano." },
            { text: "🔍 Registrar para análisis forense", correct: true, feedback: "¡Correcto! Capturaste evidencia para investigación. +95 XP", technical_note: "Registro de eventos 4656 y 4663 indica acceso a LSASS." }
        ], 
        reward: 110,
        difficulty: "expert"
    },
    { 
        id: "lateral_movement", 
        name: "MOVIMIENTO LATERAL", 
        icon: "🔄", 
        title: "Movimiento Lateral Detectado",
        message: "Conexiones SMB salientes múltiples desde tu equipo. Se ejecuta 'PsExec.exe' remotamente en 3 equipos de la red.",
        technical_details: "Movimiento lateral usando PsExec y hashes NTLM capturados. Técnica 'Pass the Hash'.",
        options: [
            { text: "🛡️ Aislar equipo y revisar ACLs", correct: true, feedback: "¡Correcto! Contenido el movimiento lateral. +120 XP", technical_note: "Revisa ACLs y elimina credenciales almacenadas." },
            { text: "🌐 Permitir conexiones SMB", correct: false, feedback: "¡Error! El malware se propagó a toda la red. -80 XP", technical_note: "Las conexiones SMB sospechosas deben bloquearse." },
            { text: "🔒 Cambiar contraseñas en todos los equipos", correct: true, feedback: "¡Correcto! Hashes inválidos, propagación detenida. +115 XP", technical_note: "Cambiar contraseñas invalida hashes robados." },
            { text: "📁 Mover archivos a otro directorio", correct: false, feedback: "¡Error! El malware ya está en ejecución.", technical_note: "Mover archivos no detiene procesos activos." }
        ], 
        reward: 120,
        difficulty: "expert"
    }
];

// ========== ESTADO DEL SIMULADOR ==========
let simulatorState = {
    active: false,
    attacksDetected: 0,
    attacksBlocked: 0,
    simulatorScore: 0,
    simulatorLevel: 1,
    currentAttack: null,
    attackInterval: null,
    terminalEnabled: false,
    difficulty: "normal",
    showTechnicalDocs: false,
    commands: {
        help: "Comandos: help, status, scan, block, logs, exit, docs, mitre, powershell",
        status: "Estado: Protegido. Nivel de seguridad: ALTO",
        scan: "Escaneando sistema... No se detectan amenazas.",
        block: "Firewall activado. Bloqueando tráfico sospechoso.",
        logs: "Últimos eventos: Inicio seguro, Firewall activo",
        exit: "Cerrando terminal...",
        docs: "Muestra documentación técnica de ataques. Uso: docs [keylogger|ransomware|backdoor|privilege_escalation|dll_injection]",
        mitre: "Muestra técnicas MITRE ATT&CK relevantes",
        powershell: "Muestra comandos útiles de PowerShell para defensa"
    }
};

// ========== FUNCIONES DEL SIMULADOR AVANZADO ==========

function startSimulator() {
    if (simulatorState.active) { addSimulatorLog("Simulador ya activo", "warning"); return; }
    
    // Preguntar nivel de dificultad al iniciar
    const difficulty = prompt("Selecciona nivel de dificultad:\n1 - NORMAL (Aprendiz)\n2 - DIFÍCIL (Experto)\n3 - EXPERTO (Hacker)\n\nEscribe 1, 2 o 3:", "1");
    
    if (difficulty === "2") {
        simulatorState.difficulty = "hard";
        addSimulatorLog("🔥 MODO DIFÍCIL ACTIVADO - Los ataques son más complejos", "warning");
        document.getElementById('simulatorDifficulty').textContent = "🔥 DIFÍCIL";
        document.getElementById('simulatorDifficulty').setAttribute('data-diff', 'hard');
    } else if (difficulty === "3") {
        simulatorState.difficulty = "expert";
        addSimulatorLog("💀 MODO EXPERTO ACTIVADO - Ataques avanzados con técnicas reales", "error");
        document.getElementById('simulatorDifficulty').textContent = "💀 EXPERTO";
        document.getElementById('simulatorDifficulty').setAttribute('data-diff', 'expert');
    } else {
        simulatorState.difficulty = "normal";
        addSimulatorLog("📚 MODO NORMAL ACTIVADO - Aprendizaje guiado", "info");
        document.getElementById('simulatorDifficulty').textContent = "📚 NORMAL";
        document.getElementById('simulatorDifficulty').setAttribute('data-diff', 'normal');
    }
    
    simulatorState.active = true;
    simulatorState.attacksDetected = 0;
    simulatorState.attacksBlocked = 0;
    simulatorState.simulatorScore = 0;
    simulatorState.simulatorLevel = 1;
    updateSimulatorUI();
    addSimulatorLog("🪟 SIMULADOR DE ATAQUES WINDOWS INICIADO", "success");
    addSimulatorLog(`🎯 Dificultad: ${simulatorState.difficulty.toUpperCase()}`, "info");
    addSimulatorLog("📖 Escribe 'docs' en la terminal para ver documentación técnica", "info");
    
    const statusIndicator = document.querySelector('#simulatorStatus .status-indicator');
    if (statusIndicator) { statusIndicator.classList.add('online'); statusIndicator.style.background = '#00ff00'; }
    document.querySelector('#simulatorStatus span').textContent = `🛡️ SISTEMA ACTIVO - MODO ${simulatorState.difficulty.toUpperCase()}`;
    
    startAttackInterval();
    enableTerminal();
}

function startAttackInterval() {
    if (simulatorState.attackInterval) clearInterval(simulatorState.attackInterval);
    
    let intervalTime;
    switch(simulatorState.difficulty) {
        case "expert": intervalTime = 8000; break;
        case "hard": intervalTime = 12000; break;
        default: intervalTime = 15000;
    }
    intervalTime = Math.max(5000, intervalTime - (simulatorState.simulatorLevel * 500));
    
    simulatorState.attackInterval = setInterval(() => { 
        if (simulatorState.active && !simulatorState.currentAttack) triggerRandomAttack(); 
    }, intervalTime);
}

function triggerRandomAttack() {
    let availableAttacks = [...advancedAttacks];
    if (simulatorState.difficulty === "normal") {
        availableAttacks = advancedAttacks.filter(a => a.difficulty !== "expert");
    } else if (simulatorState.difficulty === "hard") {
        availableAttacks = advancedAttacks;
    }
    
    const attack = { ...availableAttacks[Math.floor(Math.random() * availableAttacks.length)] };
    simulatorState.currentAttack = attack;
    simulatorState.attacksDetected++;
    updateSimulatorUI();
    addSimulatorLog(`⚠️ ALERTA: Ataque detectado - ${attack.name} (${attack.difficulty.toUpperCase()})`, "warning");
    showAdvancedAttackWindow(attack);
}

function showAdvancedAttackWindow(attack) {
    const window = document.getElementById('attackWindow');
    if (!window) return;
    
    document.getElementById('attackIcon').textContent = attack.icon;
    document.getElementById('attackTitle').textContent = attack.title;
    
    const messageDiv = document.getElementById('attackMessage');
    messageDiv.innerHTML = `
        <strong>${attack.message}</strong>
        <details style="margin-top: 10px; font-size: 0.8rem;">
            <summary>🔍 Ver detalles técnicos</summary>
            <div style="margin-top: 8px; padding: 8px; background: #0a0f2a; border-radius: 8px;">
                <strong>Técnica:</strong> ${attack.technical_details}<br><br>
                <strong>Indicadores de compromiso (IOCs):</strong><br>
                - Procesos sospechosos: ${attack.name === "keylogger" ? "logkeysvc.exe" : attack.name === "ransomware" ? "wannacry.exe" : attack.name === "backdoor" ? "svchost.exe (anómalo)" : attack.name === "privilege_escalation" ? "PrintNightmare exploit" : attack.name === "dll_injection" ? "malware.dll" : attack.name === "credential_dumping" ? "mimikatz.exe" : "PsExec.exe"}
                - Conexiones: ${attack.name === "keylogger" ? "puerto 4444" : attack.name === "ransomware" ? "185.130.5.253:443" : attack.name === "backdoor" ? "45.33.22.11:443" : "múltiples conexiones SMB"}
            </div>
        </details>
    `;
    
    const optionsDiv = document.getElementById('attackOptions');
    optionsDiv.innerHTML = '';
    attack.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'attack-option-btn';
        btn.innerHTML = `${opt.text} ${opt.technical_note ? `<span style="font-size:0.7rem; color:#aaa;"> (${opt.technical_note.substring(0, 40)}...)</span>` : ''}`;
        btn.onclick = () => handleAdvancedAttackResponse(attack, opt.correct, opt.feedback, opt.technical_note);
        optionsDiv.appendChild(btn);
    });
    
    window.style.display = 'block';
    window.classList.add(attack.id);
}

function handleAdvancedAttackResponse(attack, isCorrect, feedback, technicalNote) {
    const feedbackDiv = document.getElementById('attackFeedback');
    
    if (isCorrect) {
        let points = attack.reward;
        if (simulatorState.difficulty === "hard") points = Math.floor(points * 1.3);
        if (simulatorState.difficulty === "expert") points = Math.floor(points * 1.5);
        
        simulatorState.attacksBlocked++;
        simulatorState.simulatorScore += points;
        addSimulatorLog(`✅ ATAQUE BLOQUEADO: ${attack.name} +${points} pts (${simulatorState.difficulty})`, "success");
        
        feedbackDiv.innerHTML = `
            <div class="success-message">
                <strong>✅ ${feedback}</strong><br>
                <span style="font-size:0.8rem;">📚 Nota técnica: ${technicalNote || "Buena decisión de seguridad"}</span>
            </div>
        `;
        
        const newLevel = Math.floor(simulatorState.simulatorScore / 300) + 1;
        if (newLevel > simulatorState.simulatorLevel) {
            simulatorState.simulatorLevel = newLevel;
            addSimulatorLog(`🎉 SUBIDA DE NIVEL! Nivel ${simulatorState.simulatorLevel} (Modo ${simulatorState.difficulty.toUpperCase()})`, "success");
            startAttackInterval();
        }
    } else {
        const penalty = simulatorState.difficulty === "expert" ? 50 : 30;
        simulatorState.simulatorScore = Math.max(0, simulatorState.simulatorScore - penalty);
        addSimulatorLog(`❌ ATAQUE NO BLOQUEADO: ${attack.name} -${penalty} pts`, "error");
        
        feedbackDiv.innerHTML = `
            <div class="error-message">
                <strong>❌ ${feedback}</strong><br>
                <span style="font-size:0.8rem;">📚 Aprendizaje: ${technicalNote || "Revisa la documentación técnica para mejorar"}</span>
            </div>
        `;
    }
    updateSimulatorUI();
    
    setTimeout(() => {
        document.getElementById('attackWindow').style.display = 'none';
        document.getElementById('attackFeedback').innerHTML = '';
        simulatorState.currentAttack = null;
    }, 3000);
}

function processTerminalCommand(cmd) {
    const terminalBody = document.getElementById('terminalBody');
    const command = cmd.toLowerCase().trim();
    addTerminalLine(`PS&gt; ${cmd}`);
    
    if (command === 'help') {
        addTerminalLine("📚 COMANDOS DISPONIBLES:");
        addTerminalLine("  status - Ver estado del sistema");
        addTerminalLine("  scan - Escanear amenazas activas");
        addTerminalLine("  block - Activar firewall");
        addTerminalLine("  logs - Ver eventos recientes");
        addTerminalLine("  docs [ataque] - Ver documentación técnica");
        addTerminalLine("  mitre - Ver técnicas MITRE ATT&CK");
        addTerminalLine("  powershell - Ver comandos útiles");
        addTerminalLine("  exit - Cerrar terminal");
    }
    else if (command === 'docs') {
        addTerminalLine("📖 DOCUMENTACIÓN TÉCNICA:");
        addTerminalLine("  docs keylogger - Keylogger detection");
        addTerminalLine("  docs ransomware - Ransomware analysis");
        addTerminalLine("  docs backdoor - Backdoor identification");
        addTerminalLine("  docs privilege_escalation - Privilege escalation");
        addTerminalLine("  docs dll_injection - DLL injection");
        addTerminalLine("  docs credential_dumping - Credential dumping");
        addTerminalLine("  docs lateral_movement - Lateral movement");
    }
    else if (command.startsWith('docs ')) {
        const attackType = command.split(' ')[1];
        if (technicalDocs.attacks[attackType]) {
            const doc = technicalDocs.attacks[attackType];
            addTerminalLine(`📖 ${doc.name}: ${doc.description}`);
            addTerminalLine(`🔬 Detalles: ${doc.technical_details}`);
            addTerminalLine(`🛡️ Detección: ${doc.detection_methods.join(", ")}`);
            addTerminalLine(`🔒 Prevención: ${doc.prevention.join(", ")}`);
            addTerminalLine(`💻 Comandos útiles: ${doc.commands}`);
        } else {
            addTerminalLine(`❌ Ataque '${attackType}' no encontrado. Usa 'docs' para ver opciones.`);
        }
    }
    else if (command === 'mitre') {
        addTerminalLine("📊 TÉCNICAS MITRE ATT&CK RELEVANTES:");
        for (const [code, name] of Object.entries(technicalDocs.mitre_techniques)) {
            addTerminalLine(`  ${code}: ${name}`);
        }
    }
    else if (command === 'powershell') {
        addTerminalLine("💻 COMANDOS POWERSHELL PARA DEFENSA:");
        for (const [desc, cmdText] of Object.entries(technicalDocs.powershell_commands)) {
            addTerminalLine(`  ${desc}: ${cmdText}`);
        }
    }
    else if (command === 'status') {
        addTerminalLine(`📊 ESTADO DEL SISTEMA:`);
        addTerminalLine(`  Simulador: ${simulatorState.active ? "ACTIVO" : "INACTIVO"}`);
        addTerminalLine(`  Dificultad: ${simulatorState.difficulty.toUpperCase()}`);
        addTerminalLine(`  Ataques detectados: ${simulatorState.attacksDetected}`);
        addTerminalLine(`  Ataques bloqueados: ${simulatorState.attacksBlocked}`);
        addTerminalLine(`  Puntuación: ${simulatorState.simulatorScore}`);
        addTerminalLine(`  Nivel: ${simulatorState.simulatorLevel}`);
    }
    else if (command === 'scan') {
        addTerminalLine("[ESCANEANDO SISTEMA...]");
        setTimeout(() => {
            if (simulatorState.currentAttack) {
                addTerminalLine(`⚠️ AMENAZA ACTIVA DETECTADA: ${simulatorState.currentAttack.name}`);
            } else {
                addTerminalLine("[OK] No se detectaron amenazas adicionales.");
            }
        }, 1000);
    }
    else if (command === 'block') {
        addTerminalLine("[FIREWALL] Configurando reglas avanzadas...");
        setTimeout(() => {
            addTerminalLine("[FIREWALL] Reglas aplicadas: bloqueo de puertos 4444, 445, 3389");
            addTerminalLine("[FIREWALL] IPS activado. Monitoreando tráfico sospechoso.");
        }, 800);
    }
    else if (command === 'logs') {
        const now = new Date();
        addTerminalLine(`[${now.toLocaleTimeString()}] Evento 4624: Inicio de sesión exitoso - Usuario Guardian`);
        addTerminalLine(`[${now.toLocaleTimeString()}] Evento 5156: Conexión de red permitida`);
        if (simulatorState.attacksDetected > 0) {
            addTerminalLine(`[${now.toLocaleTimeString()}] Evento 4656: Se detectó intento de acceso a LSASS`);
        }
    }
    else if (command === 'exit') {
        addTerminalLine("Cerrando terminal...");
        setTimeout(() => {
            document.getElementById('simulatedTerminal').style.display = 'none';
        }, 500);
    }
    else {
        addTerminalLine(`Comando no reconocido: '${cmd}'. Escribe 'help' para ayuda.`);
    }
    
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

function addTerminalLine(text) {
    const terminalBody = document.getElementById('terminalBody');
    if (terminalBody) {
        const line = document.createElement('div');
        line.className = 'terminal-line';
        line.innerHTML = text;
        terminalBody.appendChild(line);
    }
}

function enableTerminal() {
    const terminal = document.getElementById('simulatedTerminal');
    const input = document.getElementById('terminalInput');
    if (terminal && input) {
        terminal.style.display = 'block';
        input.disabled = false;
        input.focus();
        addSimulatorLog("📚 Terminal avanzada activada. Escribe 'help' para comandos, 'docs' para documentación técnica.", "info");
        
        if (simulatorState.difficulty === "expert") {
            addTerminalLine("💀 MODO EXPERTO - Documentación técnica disponible");
            addTerminalLine("🔍 Escribe 'docs keylogger' para ver análisis detallado");
        }
        
        input.onkeypress = (e) => { if (e.key === 'Enter') { processTerminalCommand(input.value); input.value = ''; } };
    }
}

function updateSimulatorUI() {
    document.getElementById('attacksDetected') && (document.getElementById('attacksDetected').textContent = simulatorState.attacksDetected);
    document.getElementById('attacksBlocked') && (document.getElementById('attacksBlocked').textContent = simulatorState.attacksBlocked);
    document.getElementById('simulatorScore') && (document.getElementById('simulatorScore').textContent = simulatorState.simulatorScore);
    document.getElementById('simulatorLevel') && (document.getElementById('simulatorLevel').textContent = simulatorState.simulatorLevel);
}

function addSimulatorLog(message, type = 'info') {
    const logContent = document.getElementById('activityLogContent');
    if (!logContent) return;
    const timestamp = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `[${timestamp}] ${message}`;
    logContent.appendChild(entry);
    logContent.scrollTop = logContent.scrollHeight;
    while (logContent.children.length > 100) logContent.removeChild(logContent.firstChild);
}

function resetSimulator() {
    if (simulatorState.attackInterval) clearInterval(simulatorState.attackInterval);
    simulatorState = {
        active: false, attacksDetected: 0, attacksBlocked: 0, simulatorScore: 0, simulatorLevel: 1,
        currentAttack: null, attackInterval: null, terminalEnabled: false, difficulty: "normal",
        showTechnicalDocs: false, commands: simulatorState.commands
    };
    document.getElementById('attackWindow') && (document.getElementById('attackWindow').style.display = 'none');
    document.getElementById('simulatedTerminal') && (document.getElementById('simulatedTerminal').style.display = 'none');
    document.getElementById('simulatorDifficulty') && (document.getElementById('simulatorDifficulty').textContent = "📚 NORMAL");
    const statusIndicator = document.querySelector('#simulatorStatus .status-indicator');
    if (statusIndicator) { statusIndicator.classList.remove('online'); statusIndicator.style.background = '#ff3300'; }
    document.querySelector('#simulatorStatus span').textContent = "SISTEMA EN ESPERA - HAZ CLIC EN INICIAR";
    const logContent = document.getElementById('activityLogContent');
    if (logContent) logContent.innerHTML = '<div class="log-entry info">[SISTEMA] Simulador reiniciado.</div>';
    updateSimulatorUI();
}

function clearSimulatorLog() {
    const logContent = document.getElementById('activityLogContent');
    if (logContent) logContent.innerHTML = '<div class="log-entry info">[SISTEMA] Registro limpiado.</div>';
}

function setupSimulatorEvents() {
    document.getElementById('startSimulatorBtn')?.addEventListener('click', startSimulator);
    document.getElementById('resetSimulatorBtn')?.addEventListener('click', resetSimulator);
    document.getElementById('clearLogBtn')?.addEventListener('click', clearSimulatorLog);
    document.getElementById('closeAttackWindow')?.addEventListener('click', () => { 
        document.getElementById('attackWindow').style.display = 'none'; 
        if (simulatorState.currentAttack) { 
            addSimulatorLog(`⚠️ Alerta ignorada: ${simulatorState.currentAttack.name}`, "error"); 
            simulatorState.currentAttack = null; 
        } 
    });
    document.getElementById('closeTerminal')?.addEventListener('click', () => document.getElementById('simulatedTerminal').style.display = 'none');
    setInterval(() => { 
        const timeElem = document.getElementById('desktopTime'); 
        if (timeElem) timeElem.textContent = new Date().toLocaleTimeString().slice(0, 5); 
    }, 1000);
}

document.addEventListener('DOMContentLoaded', setupSimulatorEvents);