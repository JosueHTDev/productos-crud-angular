export interface Categoria {
  id_categoria: number;
  nombre_categoria: string;
}

export interface CategoriasResponse {
  ok: boolean;
  categorias: Categoria[];
}
