# Assets del juego

## Donde poner tus imagenes finales

- `assets/sprites/panda/`
- `assets/backgrounds/`
- `assets/sprites/enemies/skeleton/`
- `assets/sprites/npc/forest_monsters/`
- `assets/sprites/items/weapons/`

## Panda (prioridad de carga)

El juego intenta cargar por tipo:

1. `panda.*` (default)
2. `idle.*` (quieto)
3. `run.*` o `walk.*` (movimiento)

Se aceptan extensiones:

- `.png`
- `.webp`
- `.jpg`

Si usas spritesheet horizontal (ejemplo `256x64`), se anima solo.

## Fondo (prioridad de carga)

1. `background.*`
2. `bg.*`
3. `cave/cave_bg.*`

Extensiones:

- `.png`
- `.webp`
- `.jpg`

## Carpetas que deje ordenadas

- `assets/raw/`: paquetes originales comprimidos.
- `assets/sprites/panda/source/`: contenido extraido de referencia.
- `assets/sprites/enemies/skeleton/`: esqueletos enemigos.
- `assets/sprites/npc/forest_monsters/`: monstruos a rescatar.
- `assets/sprites/items/weapons/`: pistola y bala.

## Fallback automatico

Si falta algun archivo, el juego sigue funcionando con:

- Panda dibujado en canvas.
- Fondo actual por gradiente.
