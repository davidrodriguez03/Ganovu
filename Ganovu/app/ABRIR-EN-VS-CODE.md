# Abrir Ganovu en VS Code

1. Descomprime `Ganovu-codigo-fuente.zip`.
2. En VS Code, ve a **Archivo → Abrir carpeta** y selecciona `ganovu-app`, la carpeta que contiene `package.json`.
3. Abre **Terminal → Nueva terminal**. Necesitas Node.js y pnpm. En el equipo donde se preparó esta copia se usaron Node.js 24 y pnpm 11. Si tienes Node.js pero la terminal no reconoce `pnpm`, ejecuta `npm install -g pnpm@11` y vuelve a abrir la terminal.
4. Ejecuta los siguientes comandos, uno por uno:

   ```powershell
   pnpm install --frozen-lockfile
   pnpm start
   ```

5. En el iPhone, abre la cámara y escanea el QR que aparece en la terminal. El teléfono y el computador deben estar en la misma red Wi-Fi. Si Expo Go dice que hay un problema con la cuenta, ejecuta `pnpm exec expo login` en otra terminal e inicia sesión con la misma cuenta que en Expo Go. Luego vuelve a iniciar el servidor y escanea el QR nuevo.

En Ganovu, puedes entrar con cualquier PIN de cuatro dígitos. Este acceso es solo para la versión piloto.

## Dónde está cada cosa

- `src/app`: pantallas de inicio, Mi finca, animales, ordeño, calendario y mercado.
- `src/data`: estructura de la base de datos local, datos de ejemplo, catálogo de razas y lógica de los módulos.
- `src/context`: operaciones compartidas, como el registro y el cierre del ordeño.
- `src/components`: piezas visuales reutilizables.
- `assets`: logotipo, fotos y otros recursos gráficos.
- `package.json` y `pnpm-lock.yaml`: dependencias del proyecto.

Esta copia incluye el código y las imágenes de la versión actual. No incluye los registros o las fotos que hayas guardado desde tu teléfono. La app crea su propia base de datos local al abrirse por primera vez. Los datos de demostración y la sincronización local no sustituyen un servidor compartido entre fincas.
