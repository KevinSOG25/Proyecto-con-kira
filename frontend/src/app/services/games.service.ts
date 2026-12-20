import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type Carril = 'PC' | 'SWITCH' | 'ROTACION';
export type GameEstado =
  | 'PENDIENTE'
  | 'EN_CURSO'
  | 'FINALIZADO'
  | 'ABANDONADO';

export interface BacklogGame {
  id: string;
  userId: string;
  titulo: string;
  carril: Carril | string;
  plataforma: string;
  fase: string;
  turno: string;
  genero: string;
  horasTexto: string;
  horasEstimadas: number;
  esColoso: boolean;
  rolRitmo: string;
  estado: GameEstado | string;
  orden: number;
  notaCierre: string | null;
  fechaCierre: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateGame {
  titulo: string;
  carril: Carril;
  plataforma: string;
  fase?: string;
  turno?: string;
  genero?: string;
  horasTexto?: string;
  horasEstimadas?: number;
  esColoso?: boolean;
  rolRitmo?: string;
  estado?: GameEstado;
}

export type UpdateGame = Partial<CreateGame> & { notaCierre?: string | null };

@Injectable({ providedIn: 'root' })
export class GamesService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/games`;

  findAll(): Observable<BacklogGame[]> {
    return this.http.get<BacklogGame[]>(this.base);
  }

  create(dto: CreateGame): Observable<BacklogGame> {
    return this.http.post<BacklogGame>(this.base, dto);
  }

  update(id: string, dto: UpdateGame): Observable<BacklogGame> {
    return this.http.patch<BacklogGame>(`${this.base}/${id}`, dto);
  }

  reorder(carril: Carril, orderedIds: string[]): Observable<{ actualizados: number }> {
    return this.http.patch<{ actualizados: number }>(`${this.base}/reorder`, {
      carril,
      orderedIds,
    });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  seed(): Observable<{ sembrados: number; mensaje: string }> {
    return this.http.post<{ sembrados: number; mensaje: string }>(
      `${this.base}/seed`,
      {},
    );
  }
}
