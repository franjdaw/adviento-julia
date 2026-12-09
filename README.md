# Calendario de adviento para Julia 🧡

## 1. Poner tu contenido
Todo se cambia en **`data.js`**:
- Lo que va entre `[corchetes]` es para que lo escribas tú.
- **Fotos:** súbelas a `fotos/` con el mismo nombre que pone en `archivo` (ej. `fotos/dia2.jpg`). Mejor en .jpg y de menos de 1 MB cada una.
- **Vídeos de YouTube:** súbelo como "No listado" y pon el ID (lo que va después de `v=` en el enlace) en `youtube`.
- **Vídeo propio:** cambia `youtube` por `archivo: "videos/dia12.mp4"`.
- **Si no pones una foto**, ese día se ve solo con el texto (no sale ningún hueco vacío).
- **WhatsApp:** pon tu número en `whatsapp` (ej. `34600111222`) para que, cuando Julia pulse "Canjear" en un vale, te llegue un mensaje.
- **Promesas:** los días de tipo `promesa` se van guardando en el botón "Mis promesas".
- **Música:** suena una melodía romántica original muy bajita, generada por el propio navegador (no hace falta ningún archivo). Arranca al pulsar "Abrir" y se quita con el botón 🔊. Si algún día tenéis canción, pon el archivo en `musica/` y su ruta en `musica`.
- Tipos de día: `frase`, `foto`, `video`, `vale`, `promesa`, `razones`, `carta`.

## 2. Probarlo antes de enviárselo
- `tu-web.vercel.app/?test=1` desbloquea todo y muestra un botón para reiniciar el progreso.
- `tu-web.vercel.app/?test=1&fecha=2026-12-09` simula ese día (para ver el mega regalo).
- `tu-web.vercel.app/?test=1&fecha=2026-12-15` simula el día 15, etc.

Pulsa **Reiniciar progreso** al terminar de probar. Ella debe abrir el enlace normal, sin `?test=1`.

## 3. Verlo en XAMPP
Con Apache encendido: `http://localhost/adviento-julia/?test=1`

## 4. Subirlo a Vercel
**Opción A (GitHub):**
1. Crea un repositorio en GitHub y sube esta carpeta.
2. En vercel.com: Add New > Project > importa el repositorio.
3. Framework Preset: **Other**. No hace falta build. Deploy.

**Opción B (terminal):**
```
npm i -g vercel
cd adviento-julia
vercel --prod
```

Cada vez que cambies algo y hagas push (o vuelvas a ejecutar `vercel --prod`), se actualiza.

## Cómo funciona
- La primera vez que entra, todos los días ya pasados se abren de golpe como un "mega regalo".
- Después se desbloquea una casilla nueva cada día (hora de España).
- El progreso se guarda en su navegador: que lo abra siempre desde el mismo móvil y navegador.
- El 25 de diciembre aparece una casilla extra por los 15 meses.
