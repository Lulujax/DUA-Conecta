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

## 4. Un solo proyecto en Vercel
La página y el servidor van juntos. No crees otro proyecto.
1. Abre el proyecto cuyo **Domains** muestra la dirección de tu página.
2. **Settings** → **Build and Deployment**: **Framework Preset** en **Services** y **Root Directory** vacío. Guarda.
3. **Settings** → **Environment Variables**. Borra el `DATABASE_URL` viejo y deja estas:

| Nombre | Valor |
| :--- | :--- |
| `DATABASE_URL` | la de Neon |
| `JWT_SECRET` | el de tu archivo |
| `FRONTEND_URL` | la dirección de la página, sin `/` al final |
| `PUBLIC_API_URL` | la misma dirección más `/servidor` |
| `VITE_API_URL` | igual que la anterior |
| `GOOGLE_CLIENT_ID` | el Client ID |
| `PUBLIC_GOOGLE_CLIENT_ID` | el Client ID |
| `PIXABAY_API_KEY` | tu clave nueva |
| `PEXELS_API_KEY` | tu clave nueva |

## 5. Publicar
1. En **Deployments**, pulsa **Redeploy**.
2. Abre la dirección de la página con `/servidor/health` al final: debe decir `"ok": true`.
3. En Google, publica la app: página principal la dirección de la página y privacidad la misma más `/legal/privacidad`.

## 6. Prueba
Entra con Google, guarda una actividad con una foto, recarga y descarga el PDF.

## Si algo falla
Copia el texto del error de Vercel (**Deployments** → el fallido → **Logs**) y pégalo en el chat. Antes revisa que no tenga claves.
