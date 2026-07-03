/**
 * Configuración del cliente HTTP (Axios) para la comunicación
 * con el servidor de la API táctica local.
 */
const axiosInstance = axios.create({
    // URL base para los endpoints de la API
    baseURL: "http://localhost:3000/api",
    
    // Tiempo límite de espera para las solicitudes (30 segundos)
    timeout: 30000,
    
    // Permite el envío de cookies y credenciales en las peticiones CORS
    withCredentials: true
});