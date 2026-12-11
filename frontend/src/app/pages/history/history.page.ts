import {
  Component,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { finalize } from 'rxjs';
import { CurriculumService } from '../../services/curriculum.service';
import { ThemeService } from '../../services/theme.service';
import {
  CreateManualHistoryPayload,
  ManualHistoryMateria,
  SemesterHistoryEntry,
  SemesterHistoryResponse,
} from '../../models/api.models';

/** Fila editable de materia en el modal de registro manual. */
interface ManualMateriaRow {
  codigo: string;
  nombre: string;
  creditos: number;
  notaFinal: number;
}

@Component({
  selector: 'app-history-page',
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './history.page.html',
  styleUrl: './history.page.scss',
})
export class HistoryPage implements OnInit {
  private curriculumService = inject(CurriculumService);
  private theme = inject(ThemeService);
  private router = inject(Router);

  data = signal<SemesterHistoryResponse | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  mensaje = signal<string | null>(null);

  /** Periodo cuyo acordeón está expandido. */
  expanded = signal<string | null>(null);

  // ---- Modal de registro manual de semestre anterior ----
  modalOpen = signal(false);
  editId = signal<string | null>(null);
  saving = signal(false);
  modalError = signal<string | null>(null);
  showMaterias = signal(false);

  form = signal<{
    periodo: string;
    promedioFinal: number | null;
    creditosCursados: number | null;
    creditosAprobados: number | null;
  }>({
    periodo: '',
    promedioFinal: null,
    creditosCursados: null,
    creditosAprobados: null,
  });
  materiaRows = signal<ManualMateriaRow[]>([]);

  /**
   * Semestres ordenados para la vista (más reciente primero). El backend
   * entrega ascendente; la gráfica usa ese orden y la lista lo invierte.
   */
  readonly semestresVista = computed(() => {
    const s = this.data()?.semestres ?? [];
    return [...s].reverse();
  });

  lineChartData = signal<ChartData<'line'>>({ labels: [], datasets: [] });
  lineChartOptions = signal<ChartOptions<'line'>>(this.buildOptions(false));

  constructor() {
    effect(() => {
      const dark = this.theme.isDark();
      this.lineChartOptions.set(this.buildOptions(dark));
    });
  }

  ngOnInit(): void {
    this.load();
  }

  readonly hayHistorial = computed(() => (this.data()?.semestres.length ?? 0) > 0);

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.curriculumService
      .history()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          this.data.set(res);
          this.buildChart(res);
          // Expande el más reciente por defecto (último del arreglo ascendente).
          if (res.semestres.length) {
            this.expanded.set(res.semestres[res.semestres.length - 1].periodo);
          }
        },
        error: () =>
          this.error.set(
            'No se pudo cargar el historial. Verifica la conexión con el backend.',
          ),
      });
  }

  toggle(periodo: string): void {
    this.expanded.update((cur) => (cur === periodo ? null : periodo));
  }

  isOpen(periodo: string): boolean {
    return this.expanded() === periodo;
  }

  /** Reabre (deshace el cierre de) un semestre archivado. */
  reabrir(entry: SemesterHistoryEntry): void {
    if (
      !confirm(
        `¿Reabrir el semestre ${entry.periodo}? Sus materias volverán a estar activas y el cierre se deshará. Solo es posible si no hay un semestre activo en curso.`,
      )
    ) {
      return;
    }
    this.mensaje.set(null);
    this.error.set(null);
    this.curriculumService.reopenSemester(entry.periodo).subscribe({
      next: (res) => {
        this.mensaje.set(res.mensaje);
        this.load();
      },
      error: (err) =>
        this.error.set(
          err?.error?.message ??
            'No se pudo reabrir el semestre. ¿Hay un periodo activo en curso?',
        ),
    });
  }

  notaClase(nota: number): string {
    if (nota >= 4) return 'nota--safe';
    if (nota >= 3) return 'nota--mid';
    return 'nota--danger';
  }

  irADashboard(): void {
    this.router.navigate(['/']);
  }

  // ============================================================
  //  Registro manual de semestres anteriores
  // ============================================================
  abrirRegistro(): void {
    this.editId.set(null);
    this.form.set({
      periodo: '',
      promedioFinal: null,
      creditosCursados: null,
      creditosAprobados: null,
    });
    this.materiaRows.set([]);
    this.showMaterias.set(false);
    this.modalError.set(null);
    this.modalOpen.set(true);
  }

  /** Abre el modal precargado para editar un semestre manual existente. */
  editar(entry: SemesterHistoryEntry): void {
    this.editId.set(entry.id);
    this.form.set({
      periodo: entry.periodo,
      promedioFinal: entry.promedioFinal,
      creditosCursados: entry.creditosCursados,
      creditosAprobados: entry.creditosAprobados,
    });
    const rows: ManualMateriaRow[] = (entry.materias ?? []).map((m) => ({
      codigo: m.codigo ?? '',
      nombre: m.nombre,
      creditos: m.creditos,
      notaFinal: m.notaFinal,
    }));
    this.materiaRows.set(rows);
    this.showMaterias.set(rows.length > 0);
    this.modalError.set(null);
    this.modalOpen.set(true);
  }

  cerrarModal(): void {
    this.modalOpen.set(false);
    this.saving.set(false);
  }

  setFormField<K extends keyof ReturnType<typeof this.form>>(
    key: K,
    value: ReturnType<typeof this.form>[K],
  ): void {
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  /** Al escribir créditos cursados, autorrellena aprobados si está vacío. */
  onCreditosCursadosChange(value: number | null): void {
    this.form.update((f) => {
      const next = { ...f, creditosCursados: value };
      if (f.creditosAprobados === null || f.creditosAprobados === undefined) {
        next.creditosAprobados = value;
      }
      return next;
    });
  }

  toggleMaterias(): void {
    this.showMaterias.update((v) => !v);
    if (this.showMaterias() && this.materiaRows().length === 0) {
      this.agregarMateria();
    }
  }

  agregarMateria(): void {
    this.materiaRows.update((rows) => [
      ...rows,
      { codigo: '', nombre: '', creditos: 3, notaFinal: 3.0 },
    ]);
  }

  quitarMateria(i: number): void {
    this.materiaRows.update((rows) => rows.filter((_, idx) => idx !== i));
  }

  setMateriaField(
    i: number,
    key: keyof ManualMateriaRow,
    value: string | number,
  ): void {
    this.materiaRows.update((rows) =>
      rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)),
    );
  }

  /** Validación mínima del formulario antes de guardar. */
  formValido(): boolean {
    const f = this.form();
    const periodoOk = /^\d{4}-\d$/.test(f.periodo.trim());
    const promOk =
      f.promedioFinal !== null &&
      f.promedioFinal >= 0 &&
      f.promedioFinal <= 5;
    const credOk =
      f.creditosCursados !== null && f.creditosCursados >= 0;
    return periodoOk && promOk && credOk;
  }

  guardarRegistro(): void {
    if (!this.formValido()) {
      this.modalError.set(
        'Revisa el periodo (formato AAAA-N), el promedio (0–5) y los créditos.',
      );
      return;
    }
    const f = this.form();

    // Solo incluimos materias con código y nombre; filas vacías se ignoran.
    const materias: ManualHistoryMateria[] = this.showMaterias()
      ? this.materiaRows()
          .filter((r) => r.codigo.trim() && r.nombre.trim())
          .map((r) => ({
            codigo: r.codigo.trim(),
            nombre: r.nombre.trim(),
            creditos: Number(r.creditos) || 0,
            notaFinal: Number(r.notaFinal) || 0,
          }))
      : [];

    const payload: CreateManualHistoryPayload = {
      periodo: f.periodo.trim(),
      promedioFinal: Number(f.promedioFinal),
      creditosCursados: Number(f.creditosCursados),
      creditosAprobados:
        f.creditosAprobados !== null && f.creditosAprobados !== undefined
          ? Number(f.creditosAprobados)
          : undefined,
      materias,
    };

    this.saving.set(true);
    this.modalError.set(null);
    this.curriculumService
      .createManualHistory(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (res) => {
          this.mensaje.set(res.mensaje);
          this.cerrarModal();
          this.load();
        },
        error: (err) =>
          this.modalError.set(
            err?.error?.message ?? 'No se pudo guardar el semestre.',
          ),
      });
  }

  /** Elimina un registro de historial (manual o cerrado). */
  eliminar(entry: SemesterHistoryEntry): void {
    if (
      !confirm(
        `¿Eliminar el semestre ${entry.periodo} del historial? Esta acción no afecta tus materias activas.`,
      )
    ) {
      return;
    }
    this.mensaje.set(null);
    this.error.set(null);
    this.curriculumService.deleteHistory(entry.id).subscribe({
      next: (res) => {
        this.mensaje.set(res.mensaje);
        this.load();
      },
      error: (err) =>
        this.error.set(
          err?.error?.message ?? 'No se pudo eliminar el semestre.',
        ),
    });
  }

  // ---- Gráfica comparativa (semestral vs. acumulada/PGA) ----
  private buildChart(res: SemesterHistoryResponse): void {
    // Orden cronológico ascendente para la línea de tiempo.
    const cronologico = [...res.semestres].sort((a, b) =>
      a.periodo.localeCompare(b.periodo),
    );
    this.lineChartData.set({
      labels: cronologico.map((s) => s.periodo),
      datasets: [
        {
          label: 'Promedio semestral',
          data: cronologico.map((s) => Number(s.promedioFinal.toFixed(2))),
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.15)',
          tension: 0.3,
          fill: true,
          pointRadius: 4,
        },
        {
          label: 'PGA acumulado',
          data: cronologico.map((s) => Number(s.pgaAcumulado.toFixed(2))),
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.3,
          fill: false,
          borderDash: [6, 4],
          pointRadius: 4,
        },
      ],
    });
  }

  private buildOptions(dark: boolean): ChartOptions<'line'> {
    const tick = dark ? '#a1a1aa' : '#64748b';
    const grid = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';
    const tipBg = dark ? '#27272a' : '#0f172a';
    return {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 5,
          ticks: { stepSize: 1, color: tick },
          grid: { color: grid },
        },
        x: { ticks: { color: tick }, grid: { display: false } },
      },
      plugins: {
        legend: {
          display: true,
          labels: { color: tick, usePointStyle: true },
        },
        tooltip: {
          backgroundColor: tipBg,
          titleColor: '#fff',
          bodyColor: '#fff',
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${(ctx.parsed.y ?? 0).toFixed(2)} / 5.0`,
          },
        },
      },
    };
  }

  hasChartData(): boolean {
    return (this.data()?.semestres.length ?? 0) >= 1;
  }
}
