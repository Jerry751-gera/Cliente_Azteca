
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Cliente } from './cliente.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private apiURL = 'http://localhost:9021/ClienteWS';

  constructor(private http: HttpClient) {}

  listar(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.apiURL}/listar`);
  }

  guardar(cliente: Cliente): Observable<any> {
    return this.http.post(`${this.apiURL}/guardar`, cliente);
  }

  editar(cliente: Cliente): Observable<any> {
    return this.http.put(`${this.apiURL}/editar`, cliente);
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.apiURL}/eliminar/${id}`);
  }

  buscar(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiURL}/buscar/${id}`);
  }
}