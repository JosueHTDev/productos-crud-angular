import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CategoriasResponse } from '../models/categoria.model';

@Injectable({
  providedIn: 'root'
})
export class CategoriasService {
  private apiUrl = 'http://localhost:3001/api/categorias-producto';

  constructor(private http: HttpClient) {}

  getCategorias(): Observable<CategoriasResponse> {
    return this.http.get<CategoriasResponse>(this.apiUrl);
  }

  agregarCategoria(nombreCategoria: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/agregar`, { nombreCategoria });
  }

  actualizarCategoria(id: number, nombreCategoria: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/actualizar/${id}`, { nombreCategoria });
  }

  eliminarCategoria(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/eliminar/${id}`);
  }
}
