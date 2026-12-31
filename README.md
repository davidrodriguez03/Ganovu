# Ganovu

Plataforma para la gestión de fincas lecheras. El prototipo Expo usa datos de demostración.

## Ejecutar el prototipo

Con Node.js 24 y pnpm 11, desde la raíz del repositorio:

```powershell
cd Ganovu/app
pnpm install --frozen-lockfile
pnpm start --localhost
```

Abre [Ganovu en el navegador](http://localhost:8081/) e ingresa con un PIN de cuatro dígitos. En **Más opciones → Asistente Ganovu** puedes probar la guía local. Para activar respuestas generadas, crea `.env.local` a partir de `.env.example`, configura una clave de proyecto de OpenAI y un modelo compatible con Responses API, como `gpt-5-mini`, y reinicia Expo. Mantén el servidor en localhost y usa preguntas sin datos personales ni de finca. El historial de esta prueba vive en pantalla y las solicitudes al proveedor se envían con `store: false`.

Para probar en un teléfono con Expo Go, usa `pnpm start` desde la carpeta de la app. El asistente de esta prueba se abre desde la versión web local.

## Producto y colaboración

- [Backlog](Ganovu/docs/01-product-backlog.md)
- [Decisiones de negocio](Ganovu/docs/02-decisions.md)
- [Contexto de negocio](Ganovu/docs/04-business-analysis.md)
- [Inventario del prototipo y brechas](Ganovu/docs/05-prototipo-y-brechas.md)

Trabajen en ramas y revisen los cambios por pull request. El chat piloto requiere identidad verificada, límites de uso y evaluación de respuestas antes de habilitarlo para clientes.
