import { Component, OnInit, ViewChild } from '@angular/core';
import { ProductosService } from '../../services/productos.service';
import { AuthService } from '../../services/auth.service';
import { Producto } from '../../models/producto.model';
import { ProductoFormComponent } from '../producto-form/producto-form.component';
import { ProductoUpdateComponent } from '../producto-update/producto-update.component';

@Component({
  selector: 'app-productos-list',
  templateUrl: './productos-list.component.html',
  styleUrls: ['./productos-list.component.scss']
})
export class ProductosListComponent implements OnInit {
  @ViewChild('formModal') formModal!: ProductoFormComponent;
  @ViewChild('updateModal') updateModal!: ProductoUpdateComponent;

  productos: Producto[] = [];
  totalFilas: number = 0;
  cargando: boolean = false;
  error: string = '';
  mensajeExito: string = '';

  // Paginación
  limit: number = 10;
  offset: number = 0;
  paginaActual: number = 1;

  // Token
  tokenInput: string = '';
  tokenGuardado: boolean = false;

  // Producto seleccionado para editar
  productoSeleccionado: Producto | null = null;

  constructor(
    private productosService: ProductosService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.tokenInput = this.authService.getToken();
    this.tokenGuardado = !!this.tokenInput;
    if (this.tokenGuardado) {
      this.cargarProductos();
    }
  }

  guardarToken(): void {
    if (this.tokenInput.trim()) {
      this.authService.setToken(this.tokenInput.trim());
      this.tokenGuardado = true;
      this.cargarProductos();
    }
  }

  limpiarToken(): void {
    this.authService.clearToken();
    this.tokenInput = '';
    this.tokenGuardado = false;
    this.productos = [];
  }

  cargarProductos(): void {
    this.cargando = true;
    this.error = '';
    this.productosService.getProductos(this.limit, this.offset).subscribe({
      next: (res) => {
        this.productos = res.productos;
        this.totalFilas = res.cantidad_filas;
        this.cargando = false;
      },
      error: (err) => {
        this.error = 'Error al cargar los productos. Verifica el token y la conexión.';
        this.cargando = false;
      }
    });
  }

  onProductoAgregado(): void {
    this.mensajeExito = 'Producto agregado exitosamente.';
    this.cargarProductos();
    setTimeout(() => this.mensajeExito = '', 3000);
  }

  onProductoActualizado(): void {
    this.mensajeExito = 'Producto actualizado exitosamente.';
    this.cargarProductos();
    setTimeout(() => this.mensajeExito = '', 3000);
  }

  abrirFormularioActualizar(producto: Producto): void {
    this.productoSeleccionado = { ...producto };
  }

  deshabilitarProducto(producto: Producto): void {
    if (confirm(`¿Deseas deshabilitar el producto "${producto.nombre_producto}"?`)) {
      this.productosService.deshabilitarProducto(producto.id_producto).subscribe({
        next: () => {
          this.mensajeExito = 'Producto deshabilitado exitosamente.';
          this.cargarProductos();
          setTimeout(() => this.mensajeExito = '', 3000);
        },
        error: (err) => {
          this.error = 'Error al deshabilitar el producto.';
          setTimeout(() => this.error = '', 3000);
        }
      });
    }
  }

  get totalPaginas(): number {
    return Math.ceil(this.totalFilas / this.limit);
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.offset = (pagina - 1) * this.limit;
    this.cargarProductos();
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }
}
