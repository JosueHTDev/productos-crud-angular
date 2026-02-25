import { Component, EventEmitter, Output, ViewChild, ElementRef, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductosService } from '../../services/productos.service';
import { CategoriasService } from '../../services/categorias.service';
import { Categoria } from '../../models/categoria.model';

declare var bootstrap: any;

@Component({
  selector: 'app-producto-form',
  templateUrl: './producto-form.component.html',
  styleUrls: ['./producto-form.component.scss']
})
export class ProductoFormComponent implements OnInit {
  @Output() productoAgregado = new EventEmitter<void>();
  @ViewChild('modalRef') modalRef!: ElementRef;

  form: FormGroup;
  imagenFile: File | null = null;
  imagenPreview: string | null = null;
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
      usaInsumos: [0, [Validators.required]],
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

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.imagenFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.imagenPreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  submitForm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando = true;
    this.errorMsg = '';

    const formData = new FormData();
    const values = this.form.value;
    formData.append('text', JSON.stringify({
      nombreProducto: values.nombreProducto,
      descripcionProducto: values.descripcionProducto,
      precioProducto: parseFloat(values.precioProducto),
      usaInsumos: parseInt(values.usaInsumos),
      idCategoria: parseInt(values.idCategoria)
    }));

    if (this.imagenFile) {
      formData.append('imagenProducto', this.imagenFile);
    }

    this.productosService.agregarProducto(formData).subscribe({
      next: () => {
        this.guardando = false;
        this.resetForm();
        this.cerrarModal();
        this.productoAgregado.emit();
      },
      error: (err) => {
        this.guardando = false;
        this.errorMsg = err?.error?.message || 'Error al agregar el producto.';
      }
    });
  }

  resetForm(): void {
    this.form.reset({ usaInsumos: 0 });
    this.imagenFile = null;
    this.imagenPreview = null;
    this.errorMsg = '';
  }

  cerrarModal(): void {
    const el = document.getElementById('modalAgregarProducto');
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
