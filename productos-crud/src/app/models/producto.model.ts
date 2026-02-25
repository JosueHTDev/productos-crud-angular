export interface Producto {
  id_producto: number;
  nombre_producto: string;
  descripcion_producto: string;
  precio_producto: string;
  usa_insumos: string;
  id_categoria: number;
  nombre_categoria: string;
}

export interface ProductosResponse {
  ok: boolean;
  cantidad_filas: number;
  productos: Producto[];
}

export interface ProductoFormData {
  nombreProducto: string;
  descripcionProducto: string;
  precioProducto: number;
  usaInsumos?: number;
  idCategoria: number;
}
