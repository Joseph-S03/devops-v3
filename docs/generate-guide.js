const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat
} = require("docx");
const fs = require("fs");

const ACCENT  = "3B82F6";
const DARK    = "111827";
const GRAY    = "6B7280";
const LIGHT   = "F9FAFB";
const WHITE   = "FFFFFF";
const BCOLOR  = "E5E7EB";
const GREEN   = "059669";

const bdr = { style: BorderStyle.SINGLE, size: 1, color: BCOLOR };
const borders = { top: bdr, bottom: bdr, left: bdr, right: bdr };

const h1 = t => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  children: [new TextRun({ text: t, bold: true, font: "Arial", size: 30, color: DARK })],
  spacing: { before: 400, after: 160 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: ACCENT, space: 4 } },
});
const h2 = t => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  children: [new TextRun({ text: t, bold: true, font: "Arial", size: 24, color: ACCENT })],
  spacing: { before: 280, after: 120 },
});
const h3 = t => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  children: [new TextRun({ text: t, bold: true, font: "Arial", size: 22, color: DARK })],
  spacing: { before: 200, after: 80 },
});
const p = t => new Paragraph({
  children: [new TextRun({ text: t, font: "Arial", size: 20, color: DARK })],
  spacing: { before: 60, after: 100 },
  alignment: AlignmentType.JUSTIFIED,
});
const note = t => new Paragraph({
  children: [new TextRun({ text: `Nota: ${t}`, font: "Arial", size: 18, color: GRAY, italics: true })],
  spacing: { before: 40, after: 80 },
  indent: { left: 360 },
});
const bullet = t => new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  children: [new TextRun({ text: t, font: "Arial", size: 20, color: DARK })],
  spacing: { before: 40, after: 40 },
});
const numbered = t => new Paragraph({
  numbering: { reference: "numbers", level: 0 },
  children: [new TextRun({ text: t, font: "Arial", size: 20, color: DARK })],
  spacing: { before: 40, after: 40 },
});
const code = t => new Paragraph({
  children: [new TextRun({ text: t, font: "Courier New", size: 18, color: "1E293B" })],
  spacing: { before: 20, after: 20 },
  indent: { left: 360 },
  shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
});
const codes = lines => lines.map(code);
const sp = () => new Paragraph({ children: [new TextRun("")], spacing: { before: 0, after: 100 } });
const pb = () => new Paragraph({ children: [new PageBreak()] });

const tbl = (headers, rows, widths) => new Table({
  width: { size: widths.reduce((a,b)=>a+b,0), type: WidthType.DXA },
  columnWidths: widths,
  rows: [
    new TableRow({ children: headers.map((h,i) => new TableCell({
      borders, width: { size: widths[i], type: WidthType.DXA },
      shading: { fill: DARK, type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({ alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: h, bold: true, font: "Arial", size: 18, color: WHITE })] })],
    })) }),
    ...rows.map(([k, v], i) => new TableRow({ children: [
      new TableCell({ borders, width: { size: widths[0], type: WidthType.DXA },
        shading: { fill: i%2===0 ? WHITE : LIGHT, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: k, font: "Courier New", size: 18, color: ACCENT })] })],
      }),
      new TableCell({ borders, width: { size: widths[1], type: WidthType.DXA },
        shading: { fill: i%2===0 ? WHITE : LIGHT, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: v, font: "Arial", size: 18, color: DARK })] })],
      }),
    ]})),
  ],
});

const stepTbl = rows => new Table({
  width: { size: 9360, type: WidthType.DXA },
  columnWidths: [900, 8460],
  rows: rows.map(([n, t], i) => new TableRow({ children: [
    new TableCell({ borders, width: { size: 900, type: WidthType.DXA },
      shading: { fill: i%2===0 ? ACCENT : "2563EB", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 }, verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({ alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: n, bold: true, font: "Arial", size: 20, color: WHITE })] })],
    }),
    new TableCell({ borders, width: { size: 8460, type: WidthType.DXA },
      shading: { fill: i%2===0 ? WHITE : LIGHT, type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 200, right: 120 },
      children: [new Paragraph({ children: [new TextRun({ text: t, font: "Arial", size: 20, color: DARK })] })],
    }),
  ]})),
});

// ── Cover ─────────────────────────────────────────────────────────────────────
const cover = [
  sp(), sp(), sp(),
  new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "UNIVERSIDAD MARIANO GALVEZ DE GUATEMALA", bold: true, font: "Arial", size: 22, color: DARK })],
    spacing: { after: 80 },
  }),
  new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Sistemas Operativos II", font: "Arial", size: 20, color: GRAY })],
    spacing: { after: 600 },
  }),
  sp(), sp(),
  new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Guia de Implementacion", bold: true, font: "Arial", size: 40, color: ACCENT })],
    spacing: { after: 160 },
  }),
  new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Proyecto DevOps v3 — Rust + Actix-web + Docker + Koyeb", bold: true, font: "Arial", size: 24, color: DARK })],
    spacing: { after: 160 },
  }),
  new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Jose Sas", font: "Arial", size: 22, color: GRAY })],
    spacing: { after: 600 },
  }),
  sp(), sp(),
  new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Guatemala, 2025", font: "Arial", size: 20, color: GRAY })],
  }),
  pb(),
];

// ── Section 1 ─────────────────────────────────────────────────────────────────
const sec1 = [
  h1("1. Requisitos Previos"),
  p("Instala las siguientes herramientas en tu computadora con Windows antes de continuar."),
  sp(),
  h2("1.1 Git"),
  numbered("Ve a git-scm.com/download/win y descarga Git para Windows."),
  numbered("Instala con las opciones predeterminadas."),
  numbered("Verifica en PowerShell:"),
  ...codes(["git --version"]),
  sp(),
  h2("1.2 Docker Desktop"),
  numbered("Ve a docker.com/products/docker-desktop y descarga Docker Desktop para Windows."),
  numbered("Durante la instalacion acepta habilitar WSL 2 si lo solicita."),
  numbered("Reinicia la computadora al terminar."),
  numbered("Abre Docker Desktop y espera el icono verde de la ballena."),
  numbered("Verifica en PowerShell:"),
  ...codes(["docker --version", "docker compose version"]),
  sp(),
  h2("1.3 Rust (solo para compilar localmente, opcional)"),
  numbered("Ve a rustup.rs y descarga rustup-init.exe."),
  numbered("Ejecuta el instalador y elige la opcion 1 (default)."),
  numbered("Cierra y vuelve a abrir PowerShell, luego verifica:"),
  ...codes(["rustc --version", "cargo --version"]),
  note("Rust no es necesario si solo usas Docker para compilar. El Dockerfile hace todo el build dentro del contenedor."),
];

// ── Section 2 ─────────────────────────────────────────────────────────────────
const sec2 = [
  pb(),
  h1("2. Cuentas Necesarias"),
  p("Necesitas tres cuentas gratuitas. Ninguna requiere tarjeta de credito."),
  sp(),
  h2("2.1 GitHub"),
  numbered("Ve a github.com y crea una cuenta."),
  numbered("Verifica tu correo."),
  numbered("Crea un repositorio nuevo: click en + arriba a la derecha → New repository."),
  bullet("Nombre: devops-v3"),
  bullet("Visibilidad: Public"),
  bullet("Sin README, sin .gitignore"),
  bullet("Click en Create repository"),
  sp(),
  h3("Personal Access Token"),
  numbered("Click en tu foto → Settings → Developer settings → Personal access tokens → Tokens (classic)."),
  numbered("Click en Generate new token (classic)."),
  numbered("Nombre: git-devops-v3, expiracion: 90 days."),
  numbered("Marca los checkboxes repo y workflow."),
  numbered("Click en Generate token y copia el token (ghp_...). Solo se muestra una vez."),
  sp(),
  h2("2.2 Docker Hub"),
  numbered("Ve a hub.docker.com y crea una cuenta."),
  numbered("Ve a Account Settings → Security → New Access Token."),
  numbered("Nombre: github-actions, permisos: Read & Write."),
  numbered("Copia el token generado."),
  sp(),
  h2("2.3 Koyeb"),
  numbered("Ve a koyeb.com y haz click en Get Started for Free."),
  numbered("Regístrate con GitHub para vincular tu cuenta directamente."),
  numbered("Koyeb ofrece un plan gratuito permanente con 1 instancia nano sin tarjeta."),
];

// ── Section 3 ─────────────────────────────────────────────────────────────────
const sec3 = [
  pb(),
  h1("3. Subir el Proyecto a GitHub"),
  p("Descarga el archivo devops-v3.zip, extraelo en C:\\Proyectos\\devops-v3 y ejecuta en PowerShell:"),
  ...codes([
    "cd C:\\Proyectos\\devops-v3",
    "git init",
    "git add .",
    'git commit -m "initial commit"',
    "git branch -M main",
    "git remote add origin https://github.com/JoseSas/devops-v3.git",
    "git push -u origin main",
  ]),
  p("Cuando pida Username escribe tu usuario de GitHub. Cuando pida Password pega el token ghp_..."),
  sp(),
  h2("Secrets en GitHub"),
  p("Ve a github.com/JoseSas/devops-v3 → Settings → Secrets and variables → Actions → New repository secret."),
  sp(),
  tbl(["Secret", "Descripcion"], [
    ["DOCKER_USERNAME",    "Tu usuario de Docker Hub"],
    ["DOCKER_TOKEN",       "Token de Docker Hub (dckr_pat_...)"],
    ["KOYEB_SERVICE_ID",   "ID del servicio (lo obtienes en el paso 4)"],
    ["KOYEB_API_KEY",      "API Key de Koyeb (lo obtienes en el paso 4)"],
    ["KOYEB_APP_URL",      "URL de tu app en Koyeb sin https://"],
  ], [3200, 6160]),
  sp(),
  note("Agrega DOCKER_USERNAME y DOCKER_TOKEN ahora. Los de Koyeb los agregas despues de crear el servicio."),
];

// ── Section 4 ─────────────────────────────────────────────────────────────────
const sec4 = [
  pb(),
  h1("4. Despliegue en Koyeb"),
  h2("4.1 Crear el servicio"),
  stepTbl([
    ["1", "Inicia sesion en koyeb.com."],
    ["2", "Click en Create Service arriba a la derecha."],
    ["3", "Selecciona GitHub como fuente y elige el repositorio devops-v3."],
    ["4", "Branch: main. Builder: Dockerfile."],
    ["5", "En Ports escribe 8080 y protocolo HTTP."],
    ["6", "En Environment variables agrega: APP_ENV = production"],
    ["7", "Instance: Free (nano). Regions: cualquiera."],
    ["8", "Click en Deploy. Tarda 3-5 minutos la primera vez."],
  ]),
  sp(),
  h2("4.2 Obtener credenciales de Koyeb"),
  h3("Service ID"),
  numbered("En el dashboard de tu servicio, en la URL del navegador veras algo como: app.koyeb.com/services/abc123..."),
  numbered("Ese identificador es el Service ID. Copialo."),
  numbered("Agregalo en GitHub como secret: KOYEB_SERVICE_ID"),
  sp(),
  h3("API Key"),
  numbered("En koyeb.com click en tu foto → Account → API."),
  numbered("Click en Create API Token, ponle nombre: github-actions."),
  numbered("Copia el token y agregalo en GitHub como: KOYEB_API_KEY"),
  sp(),
  h2("4.3 URL de la app"),
  p("Koyeb asigna una URL automaticamente con el formato: nombre-usuario.koyeb.app o similar. La encuentras en el dashboard del servicio bajo el campo Public URL."),
  p("Agrega esa URL en GitHub como secret KOYEB_APP_URL sin el https://."),
  sp(),
  h2("4.4 Verificar"),
  ...codes([
    "https://TU-APP.koyeb.app",
    "https://TU-APP.koyeb.app/health",
    "https://TU-APP.koyeb.app/api/info",
  ]),
];

// ── Section 5 ─────────────────────────────────────────────────────────────────
const sec5 = [
  pb(),
  h1("5. Pipeline CI/CD"),
  p("El pipeline se activa automaticamente con cada git push a main y ejecuta 3 stages en secuencia."),
  sp(),
  stepTbl([
    ["Build", "Verifica formato con cargo fmt, analiza con clippy, compila en release y hace health check del contenedor."],
    ["Publish", "Login a Docker Hub, build de la imagen final multi-stage y push con tags latest y numero de build."],
    ["Deploy", "Llama al API de Koyeb para disparar el redeploy y verifica que la app responda en /health."],
  ]),
  sp(),
  h2("Probar el pipeline"),
  ...codes([
    "cd C:\\Proyectos\\devops-v3",
    "echo. >> README.md",
    'git add .',
    'git commit -m "test: verify pipeline"',
    "git push",
  ]),
  p("Ve a github.com/JoseSas/devops-v3 → pestana Actions para ver el pipeline en tiempo real."),
  note("El build de Rust tarda 3-5 minutos la primera vez. Las siguientes son mas rapidas por el cache de Cargo."),
];

// ── Section 6 ─────────────────────────────────────────────────────────────────
const sec6 = [
  pb(),
  h1("6. Ejecucion Local"),
  p("Para correr el proyecto completo en tu computadora:"),
  sp(),
  ...codes([
    "cd C:\\Proyectos\\devops-v3",
    "docker compose up -d",
  ]),
  sp(),
  tbl(["Servicio", "URL"], [
    ["Aplicacion", "http://localhost"],
    ["API Info",   "http://localhost/api/info"],
    ["Prometheus", "http://localhost:9090"],
    ["Grafana",    "http://localhost:3000  (admin / admin123)"],
  ], [3000, 6360]),
  sp(),
  h2("Comandos utiles"),
  ...codes([
    "docker compose ps                  # estado de los contenedores",
    "docker compose logs -f app         # logs en tiempo real",
    "docker compose down                # detener servicios",
  ]),
  sp(),
  h2("Compilar Rust localmente (opcional)"),
  ...codes([
    "cargo build --release",
    ".\\target\\release\\devops-v3.exe",
  ]),
];

// ── Section 7 ─────────────────────────────────────────────────────────────────
const sec7 = [
  pb(),
  h1("7. Problemas Comunes"),
  sp(),
  h2("El build de Rust falla en GitHub Actions"),
  p("Revisa el log del job Build and Test. Los errores mas frecuentes son de clippy (advertencias tratadas como errores). Corrigelos localmente con:"),
  ...codes(["cargo clippy -- -D warnings"]),
  sp(),
  h2("Koyeb no encuentra el puerto"),
  p("Asegurate de que el servicio en Koyeb tenga configurado el puerto 8080 en la seccion Ports. La app Rust escucha en ese puerto por defecto."),
  sp(),
  h2("Docker Desktop no inicia en Windows"),
  p("Habilita WSL 2 abriendo PowerShell como administrador:"),
  ...codes(["wsl --install", "wsl --update"]),
  p("Reinicia la computadora y vuelve a abrir Docker Desktop."),
  sp(),
  h2("El pipeline falla en Deploy to Koyeb"),
  p("Verifica que los secrets KOYEB_SERVICE_ID y KOYEB_API_KEY esten correctamente configurados en GitHub. El Service ID debe ser solo el identificador, sin la URL completa."),
  sp(),
  h2("La app tarda en cargar en Koyeb"),
  p("El plan gratuito de Koyeb puede tener cold starts de 5-15 segundos si la instancia estuvo inactiva. Esto es normal y no afecta la funcionalidad."),
];

// ── Document ──────────────────────────────────────────────────────────────────
const doc = new Document({
  numbering: {
    config: [
      { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•",
          alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "numbers", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.",
          alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ],
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 20, color: DARK } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal",
        run: { size: 30, bold: true, font: "Arial", color: DARK },
        paragraph: { spacing: { before: 400, after: 160 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal",
        run: { size: 24, bold: true, font: "Arial", color: ACCENT },
        paragraph: { spacing: { before: 280, after: 120 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal",
        run: { size: 22, bold: true, font: "Arial", color: DARK },
        paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 2 } },
    ],
  },
  sections: [{
    properties: {
      page: { size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } },
    },
    headers: { default: new Header({ children: [new Paragraph({
      children: [new TextRun({ text: "Guia de Implementacion — DevOps v3 (Rust + Koyeb)", font: "Arial", size: 16, color: GRAY })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: ACCENT, space: 2 } },
    })] }) },
    footers: { default: new Footer({ children: [new Paragraph({
      children: [
        new TextRun({ text: "Sistemas Operativos II  —  2025      Pagina ", font: "Arial", size: 16, color: GRAY }),
        new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 16, color: ACCENT }),
      ],
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: ACCENT, space: 2 } },
    })] }) },
    children: [
      ...cover, ...sec1, ...sec2, ...sec3, ...sec4, ...sec5, ...sec6, ...sec7,
    ],
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("/home/claude/devops-v3/docs/Guia_Implementacion_DevOps_v3.docx", buf);
  console.log("Documento generado");
});
