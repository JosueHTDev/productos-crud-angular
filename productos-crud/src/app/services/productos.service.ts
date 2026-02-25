import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto, ProductosResponse, ProductoFormData } from '../models/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private apiUrl = 'http://localhost:3001/api/productos';

  constructor(private http: HttpClient) {}

  getProductos(limit: number = 10, offset: number = 0): Observable<ProductosResponse> {
    return this.http.get<ProductosResponse>(`${this.apiUrl}?limit=${limit}&offset=${offset}`);
  }

  agregarProducto(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/agregar-producto`, formData);
  }

  actualizarProducto(id: number, datos: ProductoFormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/actualizar-producto/${id}`, datos);
  }

  deshabilitarProducto(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/deshabilitar-producto/${id}`, {});
  }
}
