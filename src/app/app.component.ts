import { Component, OnInit } from '@angular/core';
import { ClienteService } from './cliente.service';
import { Cliente } from './cliente.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.html'
})
export class AppComponent implements OnInit {
  idBuscar: number | null = null;
  clienteEncontrado: Cliente | null = null;
  mensajeError: string | null = null;

  clientes: Cliente[] = [];

  formVisible = false;
  editando = false;

  // Corregimos la inicialización! Eliminamos el campo `edad`
  // porque es opcional y no se envía desde el formulario.
  cliente: Cliente = {
    nombre: '',
    fechaNacimiento: '',
    celular: '',
    correo: ''
  };

  constructor(private clienteService: ClienteService) { }

  ngOnInit() {
    this.listar();
  }

  /**
   * Busca un cliente por ID y muestra SOLO ese registro en la tabla.
   * Si idBuscar está vacío o es 0, restaura la lista completa.
   */
  buscarPorId() {
    this.mensajeError = null;
    this.clienteEncontrado = null;

    // Si el campo está vacío o es 0 -> restaurar lista completa
    if (this.idBuscar === null || this.idBuscar === undefined || this.idBuscar === 0) {
      this.listar();
      return;
    }

    // Ejecutar la búsqueda al backend (o servicio)
    this.clienteService.buscar(this.idBuscar).subscribe({
      next: (cliente) => {
        if (cliente) {
          // Mostrar solo el cliente encontrado en la tabla
          this.clienteEncontrado = cliente;
          this.clientes = [cliente];
          this.mensajeError = null;
        } else {
          // Si el servicio retorna null/undefined
          this.clientes = [];
          this.clienteEncontrado = null;
          this.mensajeError = `Cliente con ID ${this.idBuscar} no encontrado.`;
        }
      },
      error: (err) => {
        console.error('Error buscarPorId:', err);
        // Mostrar mensaje y vaciar la tabla
        this.clientes = [];
        this.clienteEncontrado = null;
        this.mensajeError = `Cliente con ID ${this.idBuscar} no encontrado.`;
      }
    });
  }

  /**
   * Restaura la lista completa de clientes.
   */
  listar() {
    this.mensajeError = null;
    this.clienteEncontrado = null;

    this.clienteService.listar().subscribe({
      next: (data) => {
        this.clientes = data || [];
      },
      error: (err) => {
        console.error('Error listar:', err);
        this.mensajeError = 'Error al obtener la lista de clientes.';
        this.clientes = [];
      }
    });
  }

  /**
   * Limpia el campo de búsqueda y restaura la lista completa.
   * Puedes llamar esto desde un botón "Limpiar" si lo deseas.
   */
  limpiarBusqueda() {
    this.idBuscar = null;
    this.mensajeError = null;
    this.clienteEncontrado = null;
    this.listar();
  }

  mostrarFormulario() {
    this.editando = false;
    this.formVisible = true;
    this.mensajeError = null;
    this.cliente = { nombre: '', fechaNacimiento: '', celular: '', correo: '' };
  }

  editar(c: Cliente) {
    this.editando = true;
    this.formVisible = true;
    this.cliente = { ...c };
    this.mensajeError = null;
  }

  cancelarFormulario() {
    this.formVisible = false;
    this.editando = false;
    this.mensajeError = null;
    this.cliente = { nombre: '', fechaNacimiento: '', celular: '', correo: '' };
  }

  confirmarFormulario() {
    if (this.editando) {
      this.editarCliente();
    } else {
      this.guardarCliente();
    }
  }

  guardarCliente() {
    if (!this.cliente.nombre || !this.cliente.fechaNacimiento || !this.cliente.celular || !this.cliente.correo) {
      this.mensajeError = 'Completa todos los campos antes de guardar.';
      return;
    }

    this.clienteService.guardar(this.cliente).subscribe({
      next: () => {
        this.formVisible = false;
        this.mensajeError = null;
        this.cliente = { nombre: '', fechaNacimiento: '', celular: '', correo: '' };
        this.listar();
      },
      error: (err) => {
        console.error('Error guardarCliente:', err);
        this.mensajeError = 'Ocurrió un error al guardar el cliente.';
      }
    });
  }

  editarCliente() {
    if (!this.cliente.id) {
      this.mensajeError = 'ID inválido para editar.';
      return;
    }

    this.clienteService.editar(this.cliente).subscribe({
      next: () => {
        this.formVisible = false;
        this.editando = false;
        this.mensajeError = null;
        this.listar();
      },
      error: (err) => {
        console.error('Error editarCliente:', err);
        this.mensajeError = 'Ocurrió un error al editar el cliente.';
      }
    });
  }

  eliminar(id?: number) {
    if (!id) return;
    // Se recomienda usar un modal en lugar de 'confirm' en aplicaciones reales
    // ya que 'confirm' bloquea la UI.
    if (!confirm('¿Eliminar este cliente?')) return;

    this.clienteService.eliminar(id).subscribe({
      next: () => {
        if (this.idBuscar && this.idBuscar > 0) {
          this.limpiarBusqueda();
        } else {
          this.listar();
        }
      },
      error: (err) => {
        console.error('Error eliminar:', err);
        this.mensajeError = 'Ocurrió un error al eliminar el cliente.';
      }
    });
  }
}
