import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductosService } from '../../services/productos.service';
import { CategoriasService } from '../../services/categorias.service';
import { Producto } from '../../models/producto.model';
import { Categoria } from '../../models/categoria.model';

declare var bootstrap: any;

@Component({
  selector: 'app-producto-update',
  templateUrl: './producto-update.component.html',
  styleUrls: ['./producto-update.component.scss']
})
export class ProductoUpdateComponent implements OnChanges, OnInit {
  @Input() producto: Producto | null = null;
  @Output() productoActualizado = new EventEmitter<void>();

  form: FormGroup;
  guardando: boolean = false;
  errorMsg: string = '';
  categorias: Categoria[] = [];

  constructor(
    private fb: FormBuilder,
    private productosService: ProductosService,
    private categoriasService: CategoriasService
  ) {
    this.form = this.fb.group({
      nombreProducto: ['', [Validators.required, Validators.minLength(3)]],
      descripcionProducto: ['', [Validators.required]],
      precioProducto: ['', [Validators.required, Validators.min(0.01)]],
      idCategoria: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.cargarCategorias();
  }

  cargarCategorias(): void {
    this.categoriasService.getCategorias().subscribe({
      next: (res) => this.categorias = res.categorias,
      error: () => {}
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['producto'] && this.producto) {
      this.form.patchValue({
        nombreProducto: this.producto.nombre_producto,
        descripcionProducto: this.producto.descripcion_producto,
        precioProducto: parseFloat(this.producto.precio_producto),
        idCategoria: this.producto.id_categoria
      });
      this.errorMsg = '';
    }
  }

  submitForm(): void {
    if (this.form.invalid || !this.producto) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando = true;
    this.errorMsg = '';

    const values = this.form.value;
    const datos = {
      nombreProducto: values.nombreProducto,
      descripcionProducto: values.descripcionProducto,
      precioProducto: parseFloat(values.precioProducto),
      idCategoria: parseInt(values.idCategoria)
    };

    this.productosService.actualizarProducto(this.producto.id_producto, datos).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarModal();
        this.productoActualizado.emit();
      },
      error: (err) => {
        this.guardando = false;
        this.errorMsg = err?.error?.message || 'Error al actualizar el producto.';
      }
    });
  }

  cerrarModal(): void {
    const el = document.getElementById('modalActualizarProducto');
    if (el) {
      const modal = bootstrap.Modal.getInstance(el);
      modal?.hide();
    }
  }

  isInvalid(campo: string): boolean {
    const c = this.form.get(campo);
    return !!(c && c.invalid && c.touched);
  }
}
