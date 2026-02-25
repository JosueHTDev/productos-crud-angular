import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategoriasService } from '../../services/categorias.service';
import { AuthService } from '../../services/auth.service';
import { Categoria } from '../../models/categoria.model';

declare var bootstrap: any;

@Component({
  selector: 'app-categorias-list',
  templateUrl: './categorias-list.component.html',
  styleUrls: ['./categorias-list.component.scss']
})
export class CategoriasListComponent implements OnInit {
  categorias: Categoria[] = [];
  cargando = false;
  guardando = false;
  error = '';
  mensajeExito = '';

  // Formulario agregar
  formAgregar: FormGroup;

  // Edición inline
  categoriaEditando: Categoria | null = null;
  formEditar: FormGroup;

  constructor(
    private categoriasService: CategoriasService,
    public authService: AuthService,
    private fb: FormBuilder
  ) {
    this.formAgregar = this.fb.group({
      nombreCategoria: ['', [Validators.required, Validators.minLength(2)]]
    });
    this.formEditar = this.fb.group({
      nombreCategoria: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit(): void {
    if (this.authService.getToken()) {
      this.cargarCategorias();
    }
  }

  cargarCategorias(): void {
    this.cargando = true;
    this.error = '';
    this.categoriasService.getCategorias().subscribe({
      next: (res) => {
        this.categorias = res.categorias;
        this.cargando = false;
      },
      error: () => {
        this.error = 'Error al cargar las categorías. Verifica el token.';
        this.cargando = false;
      }
    });
  }

  // ── AGREGAR ──────────────────────────────────────────
  submitAgregar(): void {
    if (this.formAgregar.invalid) {
      this.formAgregar.markAllAsTouched();
      return;
    }
    this.guardando = true;
    this.error = '';
    this.categoriasService.agregarCategoria(this.formAgregar.value.nombreCategoria).subscribe({
      next: () => {
        this.guardando = false;
        this.formAgregar.reset();
        this.cerrarModal('modalAgregarCategoria');
        this.mostrarExito('Categoría agregada exitosamente.');
        this.cargarCategorias();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.message || 'Error al agregar la categoría.';
      }
    });
  }

  // ── EDITAR ───────────────────────────────────────────
  iniciarEdicion(cat: Categoria): void {
    this.categoriaEditando = { ...cat };
    this.formEditar.patchValue({ nombreCategoria: cat.nombre_categoria });
    this.error = '';
  }

  submitActualizar(): void {
    if (this.formEditar.invalid || !this.categoriaEditando) {
      this.formEditar.markAllAsTouched();
      return;
    }
    this.guardando = true;
    this.error = '';
    this.categoriasService.actualizarCategoria(
      this.categoriaEditando.id_categoria,
      this.formEditar.value.nombreCategoria
    ).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarModal('modalEditarCategoria');
        this.categoriaEditando = null;
        this.mostrarExito('Categoría actualizada exitosamente.');
        this.cargarCategorias();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.message || 'Error al actualizar la categoría.';
      }
    });
  }

  // ── ELIMINAR ─────────────────────────────────────────
  eliminarCategoria(cat: Categoria): void {
    if (confirm(`¿Estás seguro de eliminar la categoría "${cat.nombre_categoria}"?\nEsta acción no se puede deshacer.`)) {
      this.categoriasService.eliminarCategoria(cat.id_categoria).subscribe({
        next: () => {
          this.mostrarExito('Categoría eliminada exitosamente.');
          this.cargarCategorias();
        },
        error: (err) => {
          this.error = err?.error?.message || 'Error al eliminar la categoría.';
          setTimeout(() => this.error = '', 4000);
        }
      });
    }
  }

  // ── HELPERS ──────────────────────────────────────────
  mostrarExito(msg: string): void {
    this.mensajeExito = msg;
    setTimeout(() => this.mensajeExito = '', 3500);
  }

  cerrarModal(id: string): void {
    const el = document.getElementById(id);
    if (el) bootstrap.Modal.getInstance(el)?.hide();
  }

  isInvalid(form: FormGroup, campo: string): boolean {
    const c = form.get(campo);
    return !!(c && c.invalid && c.touched);
  }

  resetAgregar(): void {
    this.formAgregar.reset();
    this.error = '';
  }

  getCategoriaColor(index: number): string {
    const colores = ['#0d6efd', '#198754', '#dc3545', '#fd7e14', '#6f42c1', '#0dcaf0', '#20c997', '#ffc107'];
    return colores[index % colores.length];
  }
}
