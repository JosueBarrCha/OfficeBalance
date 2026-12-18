# Office Balance

Calendario de asistencia con Google, Cloud Firestore y reportes PDF. Sitio estático sin compilación. No requiere instalar Node.js. Esta versión usa un proyecto Firebase independiente de GuitarTracker.

## 1. Conecta tu proyecto nuevo

1. En https://console.firebase.google.com crea el proyecto y registra una aplicación web en Configuración del proyecto → General → Tus apps. Puedes omitir Firebase Hosting.
2. Copia únicamente la declaración pública `const firebaseConfig = { ... };` del SDK web y reemplaza el contenido de `firebase-config.js`. Usa el objeto completo. No agregues imports ni inicialización. Nunca subas claves privadas, archivos de cuenta de servicio o tokens.
3. En Authentication → Método de acceso, habilita Google, elige el correo de soporte y guarda. En Authentication → Configuración → Dominios autorizados agrega `josuebarrcha.github.io` sin protocolo ni ruta.
4. En Firestore Database crea la base de datos predeterminada en modo de producción. En la pestaña Reglas reemplaza las reglas del **proyecto nuevo** por el contenido de `firestore.rules` y pulsa Publicar. Subir este archivo a GitHub por sí solo no activa las reglas.
5. En el simulador de reglas verifica que una lectura sin sesión y una lectura desde otro UID sean rechazadas para `/users/UID_DE_PRUEBA/officeBalance/calendar`.

## 2. Publica en GitHub Pages

1. Descomprime el ZIP. En https://github.com/new crea OfficeBalance en JosueBarrCha con rama main. Si ya existe, usa ese repositorio. Elige un plan y visibilidad compatibles con Pages. El sitio publicado y sus archivos estáticos serán accesibles públicamente.
2. En Add file → Upload files sube los archivos descomprimidos en la raíz de main, con index.html directamente en la raíz. Si creaste un README inicial, puedes conservarlo. Nunca incluyas respaldos JSON ni reportes personales.
3. En Settings → Pages → Build and deployment selecciona Deploy from a branch, main y /(root). Guarda y comprueba el despliegue en Actions.
4. Abre https://josuebarrcha.github.io/OfficeBalance/ cuando termine. Si aparece un aviso de configuración, verifica el archivo firebase-config.js publicado y recarga la página.

## 3. Migra y verifica

- Abre https://office-balance-cr.gildedorchid128.chatgpt.site en el navegador y dispositivo donde registraste las fechas. Usa Exportar para guardar el JSON. Conserva esa copia en privado.
- En Pages pulsa Continuar con Google y comprueba el correo de la sesión. Usa Importar JSON una sola vez con la cuenta correcta. La importación reemplaza el calendario completo de esa cuenta, incluidos rangos y fines de semana. No combina respaldos. La app anterior queda independiente.
- Espera la confirmación de guardado. Abre el calendario con la misma cuenta en otro dispositivo, compara un trimestre y descarga el PDF. Una cuenta distinta debería comenzar vacía. Cierra sesión al terminar en equipos compartidos.

## Datos y límites

Cualquier usuario de Google que pueda iniciar sesión puede crear su propio calendario. Las reglas restringen cada documento a su UID. Para uso exclusivo de una persona, añade en owner() la condición `&& request.auth.uid == 'TU_UID_REAL'` antes del punto y coma, con el UID que aparece en Authentication → Usuarios, y vuelve a publicar las reglas.

La sesión se conserva en la pestaña. Se requiere internet para guardar. La app usa un documento por cuenta en users/{uid}/officeBalance/calendar con un máximo de 950 000 bytes de calendario JSON. Los cambios de otra sesión se sincronizan en vivo. Ante un conflicto se recarga la versión del servidor y debes repetir la edición. Ante un error de escritura se recupera la última versión confirmada.

Si el navegador bloquea la ventana de Google, permite ventanas emergentes para el sitio. Si aparece permission-denied, revisa el proyecto, el UID y las reglas publicadas. No abras la base de datos al público.
