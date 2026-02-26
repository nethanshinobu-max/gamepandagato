# Deploy estable con GitHub Pages

Este proyecto ya queda listo para Pages con el workflow:

- `.github/workflows/pages.yml`

## 1) Crear repo y subir codigo

En `c:\Users\nagat\gat0pand`:

```powershell
git init
git branch -M main
git add .
git commit -m "Panda Type Shy Juego"
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

## 2) Activar GitHub Pages

En GitHub:

1. Ir a `Settings`.
2. Ir a `Pages`.
3. En `Build and deployment`, elegir `GitHub Actions`.

Al hacer push a `main`, se publica solo.

## 3) URL final

Queda en:

`https://TU_USUARIO.github.io/TU_REPO/`
