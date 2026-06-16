# 🚀 Documentación del Proyecto: NeoTask (Todo REST)

¡Bienvenido a la documentación técnica de **NeoTask**! Esta aplicación es un gestor de tareas avanzado construido con una arquitectura cliente-servidor, que utiliza **Spring Boot** en el backend y **HTML/CSS/JS Vanilla** en el frontend, apoyado por una base de datos en memoria **H2**.

---

## Arquitectura General

El proyecto sigue una arquitectura **RESTful**. El backend funciona como una API pura que expone recursos (`JSON`) y el frontend es una SPA (Single Page Application) ligera que consume esos recursos.

### Tecnologías Clave:
*   **Backend:** Java 21, Spring Boot 3, Spring Web, Spring Data JPA, Spring Security.
*   **Base de Datos:** H2 Database (en memoria) para un despliegue rápido y sin dependencias externas.
*   **Frontend:** HTML5 semántico, CSS3 moderno (con variables y animaciones glassmorphism) y JavaScript Vanilla asíncrono (`fetch` API).

---

## Explicación de Clases Clave (Backend)

El código Java está dividido lógicamente en paquetes por dominio (Usuarios, Tareas, Seguridad). Aquí explicamos las clases más "guay" e importantes:

### 1. Módulo de Seguridad (`com.openwebinars.todo.rest.security`)
La seguridad es el escudo del proyecto. Se encarga de decidir quién entra y qué puede hacer.

*   **`SecurityConfig`**: Es el cerebro de la seguridad. Define las reglas de juego. Permite que el frontend cargue los recursos estáticos (`.html`, `.css`, `.js`) y las rutas públicas como el registro (`/user/register`), pero bloquea todas las demás rutas obligando a que el usuario envíe sus credenciales por *HTTP Basic Auth*. Además, desactiva CSRF (al ser una API REST sin cookies de sesión) y configura CORS.
*   **`CustomAuthenticationEntryPoint`**: ¡Una clase súper útil! Por defecto, Spring Security muestra una ventana emergente fea del navegador cuando fallas la contraseña. Esta clase intercepta ese fallo y en su lugar devuelve un mensaje JSON limpio `{"status": 401, "message": "No autorizado"}`, permitiendo que el frontend maneje el error y muestre un bonito Toast.

### 2. Módulo de Usuarios (`com.openwebinars.todo.rest.users`)
Gestiona quién usa la aplicación y sus roles.

*   **`User` (Entidad)**: Representa a los usuarios en la base de datos (`user_entity`). Implementa la interfaz `UserDetails` de Spring Security, lo que significa que Spring sabe automáticamente cómo extraer el *username*, la *password* y los *roles* (autoridades) de esta entidad para el login.
*   **`UserService`**: Contiene la lógica de negocio. Tiene métodos para registrar nuevos usuarios cifrando sus contraseñas con **BCrypt**, ascender usuarios a `GESTOR`, o eliminarlos.
*   **`UserController`**: Los endpoints REST (`/user`). Tiene métodos protegidos de forma dinámica. Por ejemplo, tiene una anotación `@PreAuthorize("hasRole('ADMIN')")` en el método `getAll()` que obliga a que solo el jefe (el admin) pueda sacar el listado completo del directorio de usuarios.

### 3. Módulo de Tareas (`com.openwebinars.todo.rest.controller` / `service`)
El núcleo funcional de la aplicación.

*   **`Task` (Entidad)**: Guarda qué hay que hacer, cuándo (`deadline`), su prioridad, estado actual y lo más importante: se relaciona con la clase `User` mediante una relación `@ManyToOne` (cada tarea tiene un `author`).
*   **`TaskService`**: Se encarga de hacer las validaciones antes de guardar en base de datos. Por ejemplo, asegura que no puedas borrar una tarea que no es tuya.
*   **`TaskController`**: Expone las rutas `/task/`. Inyecta el usuario que está haciendo la petición automáticamente usando `@AuthenticationPrincipal User user`. Esto permite que el backend sepa siempre de quién es la tarea sin que el frontend tenga que enviar el ID del usuario.

---

##  Cómo funciona el Frontend (`app.js`)

El frontend no usa React ni Angular, es puro músculo **Vanilla JS**. Así es como hace su magia:

1.  **Manejo de Estado Ligero:** La variable global `credentials = { username, password }` mantiene al usuario logueado en memoria. Si se recarga la página, se pierde la sesión (ideal para máxima seguridad en ordenadores compartidos).
2.  **El Helper `apiCall`**: En lugar de repetir configuraciones de `fetch` 50 veces, hay una función maestra llamada `apiCall(endpoint, method, body)`. Esta función inyecta mágicamente el `Authorization: Basic ...` en las cabeceras de cada petición si hay credenciales guardadas.
3.  **Flujo de Registro / Login**: 
    *   Al registrarse, se envía un `POST` puro sin credenciales. 
    *   Si hay éxito, el JS cambia las clases CSS (`hidden`) para mostrar el panel de Login rellenando automáticamente el nombre de usuario.
    *   Al hacer Login, se llama al endpoint `/user/me`. Si el backend responde con un 200 OK, significa que las credenciales son válidas. Además, el JSON devuelto nos indica el `role` del usuario. Si es `ADMIN`, el JS quita la clase `hidden` del botón "Directorio de Usuarios".
4.  **Inyección en el DOM**: Tras traer la lista de tareas en formato JSON, se hace un `forEach` construyendo "cards" (tarjetas) de HTML y se inyectan en el contenedor `taskList` usando `innerHTML`.

---

##  Ciclo de Vida: "¿Qué pasa cuando guardo una tarea?"

Para entender cómo encaja todo, aquí tienes el viaje de un dato desde que pulsas el botón hasta que se guarda:

1.  **Frontend (Usuario)**: Rellenas el título, prioridad y fecha límite, y le das a *Guardar Tarea*.
2.  **JS (`app.js`)**: Captura el evento `submit`. Recolecta los valores de los inputs, crea un objeto Javascript, y llama a `apiCall("/task/", "POST", objeto)`. El JS codifica la contraseña del usuario en Base64 y la adjunta en las cabeceras (`Basic cGVwZToxMjM0NQ==`).
3.  **Filtro de Seguridad (Java)**: Spring Security intercepta la petición entrante. Lee la cabecera Basic Auth, descifra el Base64, busca el usuario en H2 y verifica que la contraseña coincida con el *hash BCrypt* guardado. Al coincidir, deja pasar la petición.
4.  **Controlador (`TaskController`)**: Recibe el JSON entrante y lo convierte automáticamente en un objeto Java (`EditTaskDto`). 
5.  **Servicio y Repositorio**: El `TaskService` crea una nueva entidad `Task`, le asigna el usuario que pasó el filtro de seguridad, y llama a `taskRepository.save()`. Hibernate (JPA) traduce esto a una sentencia `INSERT INTO task ...` en la base de datos H2.
6.  **Respuesta**: El backend devuelve un `201 Created` con el JSON de la nueva tarea.
7.  **Actualización UI**: El `app.js` recibe la confirmación, muestra un Toast verde diciendo "Tarea guardada", limpia el formulario y vuelve a descargar la lista de tareas (`loadTasks()`) para repintar la pantalla con la nueva tarea incluida.


