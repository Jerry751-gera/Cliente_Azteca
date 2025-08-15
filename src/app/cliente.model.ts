export interface Cliente {
    id?: number;
    nombre: string;
    fechaNacimiento: string;
    // Corregimos el tipo a 'number' y lo hacemos opcional
    edad?: number;
    celular: string;
    correo: string;
}
