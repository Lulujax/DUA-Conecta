# Tus pasos para publicar DUA-Conecta

Las claves se escriben en cada sitio. No las pegues en el chat.

## 0. Cambia las claves viejas
El historial del repositorio es público. Crea claves nuevas para Gmail, Pixabay y Pexels, y borra el proyecto viejo de Supabase.

## 1. Base de datos en Neon
1. Entra a https://neon.com y crea una cuenta.
2. Crea un proyecto llamado `dua-conecta`, región **AWS US East (N. Virginia)**.
3. Botón **Connect**, deja marcado **Connection pooling** y copia la dirección que empieza por `postgresql://`.
4. Crea el archivo `server/.env.production.local` con estas dos líneas:
   ```
   DATABASE_URL=la_direccion_de_neon
   JWT_SECRET=el_secreto_del_paso_siguiente
   ```
5. Para inventar el secreto, ejecuta en la terminal y copia el resultado:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

## 2. Carga las plantillas en Neon
Desde la carpeta `server`:
```powershell
bun --env-file=.env.production.local run seed.ts
```
Debe terminar diciendo 33 plantillas.

## 3. Google
1. Entra a https://console.cloud.google.com y crea un proyecto `DUA-Conecta`.
2. Busca **Google Auth Platform** → **Get started**: nombre `DUA-Conecta`, tu correo de soporte, público **External**.
3. En **Audience** pulsa **Publish app**.
4. En **Clients** → **Create client** → **Web application**.
5. En **Authorized JavaScript origins** agrega:
   - `http://localhost`
   - `http://localhost:5173`
   - la dirección de tu página en Vercel, sin `/` al final
6. Copia el **Client ID** (termina en `.apps.googleusercontent.com`). No es secreto. El *Client secret* no se usa.

## 4. Servidor en Vercel
1. https://vercel.com → **Add New** → **Project** → el mismo repositorio.
2. Nombre `dua-conecta-api`, **Root Directory** `server`.
3. En **Environment Variables**:

| Nombre | Valor |
| :--- | :--- |
| `DATABASE_URL` | la de Neon |
| `JWT_SECRET` | el mismo del paso 1 |
| `FRONTEND_URL` | la dirección de tu página, sin `/` al final |
| `GOOGLE_CLIENT_ID` | el Client ID |
| `PIXABAY_API_KEY` | tu clave nueva |
| `PEXELS_API_KEY` | tu clave nueva |

4. **Deploy**. Copia la dirección que te da y ábrela con `/health` al final: debe decir `"ok": true`.

## 5. Página en Vercel
1. Abre tu proyecto de la página. En **Settings**, **Root Directory** debe ser `client`.
2. En **Environment Variables**:

| Nombre | Valor |
| :--- | :--- |
| `PUBLIC_API_URL` | la dirección del servidor, sin `/` al final |
| `VITE_API_URL` | la misma |
| `PUBLIC_GOOGLE_CLIENT_ID` | el Client ID |

3. En **Deployments**, vuelve a publicar (**Redeploy**).

## 6. Prueba
Entra con Google, guarda una actividad con una foto, recarga y descarga el PDF.

## Si algo falla
Copia el texto del error de Vercel (**Deployments** → el fallido → **Logs**) y pégalo en el chat. Antes revisa que no tenga claves.
