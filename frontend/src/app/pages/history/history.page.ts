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
import { Chart, ChartData, ChartOptions, Plugin } from 'chart.js';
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

  /** Gráfico combinado: barras (promedio) + línea (PGA acumulado). */
  lineChartData = signal<ChartData<'bar'>>({ labels: [], datasets: [] });
  lineChartOptions = signal<ChartOptions<'bar'>>(this.buildOptions(false));
  /** Créditos por periodo, en el orden de las etiquetas (para el tooltip). */
  private creditosPorPeriodo: number[] = [];

  /** Plugins inline (línea de meta + etiquetas de valor). Reactivos al tema. */
  lineChartPlugins = signal<Plugin<'bar'>[]>([]);

  /**
   * Tendencia del último semestre vs. el anterior (promedio semestral).
   * null si hay menos de 2 semestres.
   */
  readonly tendencia = computed<{ delta: number; sube: boolean } | null>(() => {
    const s = this.data()?.semestres ?? [];
    if (s.length < 2) return null;
    // semestres viene ascendente: los dos últimos son los más recientes.
    const ultimo = s[s.length - 1].promedioFinal;
    const previo = s[s.length - 2].promedioFinal;
    const delta = Number((ultimo - previo).toFixed(2));
    return { delta, sube: delta >= 0 };
  });

  constructor() {
    effect(() => {
      const dark = this.theme.isDark();
      this.lineChartOptions.set(this.buildOptions(dark));
      this.lineChartPlugins.set([this.buildValueLabelsPlugin(dark), this.buildMetaLinePlugin(dark)]);
      // Rehace colores dependientes del tema (p. ej. borde de puntos).
      const d = this.data();
      if (d) this.buildChart(d);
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
          const dark = this.theme.isDark();
          this.buildChart(res);
          // Recalcula opciones (min dinámico del eje Y depende de los datos).
          this.lineChartOptions.set(this.buildOptions(dark));
          this.lineChartPlugins.set([
            this.buildValueLabelsPlugin(dark),
            this.buildMetaLinePlugin(dark),
          ]);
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

  // ---- Gráfica combinada (barras promedio + línea PGA acumulado) ----

  /** Mínimo visible del eje Y: baja 0.35 bajo el menor dato, redondeado a 0.1. */
  private minEjeY(): number {
    const s = this.data()?.semestres ?? [];
    if (!s.length) return 0;
    const valores = s.flatMap((x) => [x.promedioFinal, x.pgaAcumulado]);
    const minValor = Math.min(...valores);
    return Math.max(0, Math.floor((minValor - 0.35) * 10) / 10);
  }

  private buildChart(res: SemesterHistoryResponse): void {
    const dark = this.theme.isDark();
    // Orden cronológico ascendente real para el eje X.
    const cronologico = [...res.semestres].sort((a, b) =>
      a.periodo.localeCompare(b.periodo),
    );
    this.creditosPorPeriodo = cronologico.map((s) => s.creditosCursados);

    // Borde de los puntos de la línea: oscuro en claro, claro en oscuro.
    const pointBorder = dark ? '#18181b' : '#ffffff';

    this.lineChartData.set({
      labels: cronologico.map((s) => s.periodo),
      datasets: [
        {
          type: 'bar',
          label: 'Promedio semestral',
          data: cronologico.map((s) => Number(s.promedioFinal.toFixed(2))),
          backgroundColor: 'rgba(139, 92, 246, 0.28)',
          borderColor: '#8b5cf6',
          borderWidth: 1.5,
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 44,
          barThickness: 36,
          order: 2,
        },
        {
          type: 'line',
          label: 'PGA acumulado',
          data: cronologico.map((s) => Number(s.pgaAcumulado.toFixed(2))),
          borderColor: '#34d399',
          backgroundColor: '#34d399',
          borderWidth: 3,
          tension: 0.35,
          fill: false,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: '#34d399',
          pointBorderColor: pointBorder,
          pointBorderWidth: 2,
          order: 1,
        } as any,
      ],
    });
  }

  private buildOptions(dark: boolean): ChartOptions<'bar'> {
    const tick = dark ? '#a1a1aa' : '#64748b';
    const grid = dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)';
    const tipBg = dark ? '#27272a' : '#0f172a';
    const min = this.minEjeY();
    return {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 24 } }, // espacio para las etiquetas de valor
      scales: {
        y: {
          min,
          max: 5,
          ticks: { stepSize: 0.25, color: tick },
          grid: { color: grid },
          border: { display: false },
        },
        x: {
          ticks: { color: tick },
          grid: { display: false },
          border: { display: false },
        },
      },
      plugins: {
        legend: { display: false }, // leyenda compacta propia en la cabecera
        tooltip: {
          backgroundColor: tipBg,
          titleColor: '#fff',
          bodyColor: '#fff',
          padding: 12,
          displayColors: false,
          callbacks: {
            // Un solo cuadro con todas las métricas del periodo.
            title: (items) => `Periodo ${items[0]?.label ?? ''}`,
            label: () => '',
            afterBody: (items) => {
              const i = items[0]?.dataIndex ?? 0;
              const ds = this.lineChartData().datasets;
              const prom = Number(ds[0]?.data?.[i] ?? 0);
              const pga = Number(ds[1]?.data?.[i] ?? 0);
              const cred = this.creditosPorPeriodo[i] ?? 0;
              return [
                `Promedio semestral: ${prom.toFixed(2)}`,
                `PGA acumulado: ${pga.toFixed(2)}`,
                `Créditos del periodo: ${cred}`,
              ];
            },
          },
        },
      },
    };
  }

  /**
   * Plugin inline: dibuja el valor numérico (toFixed(2)) encima de cada punto
   * del PGA y encima de cada barra de promedio, con alto contraste.
   */
  private buildValueLabelsPlugin(dark: boolean): Plugin<'bar'> {
    const barColor = dark ? '#c4b5fd' : '#6d28d9';
    const lineColor = dark ? '#34d399' : '#047857';
    return {
      id: 'valueLabels',
      afterDatasetsDraw: (chart: Chart) => {
        const { ctx } = chart;
        ctx.save();
        ctx.font =
          '600 11px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        chart.data.datasets.forEach((dataset, di) => {
          const meta = chart.getDatasetMeta(di);
          if (meta.hidden) return;
          const esLinea = (dataset as any).type === 'line';
          ctx.fillStyle = esLinea ? lineColor : barColor;
          meta.data.forEach((el, i) => {
            const v = Number(dataset.data[i] ?? 0);
            if (!isFinite(v)) return;
            const { x, y } = el.getProps(['x', 'y'], true) as {
              x: number;
              y: number;
            };
            // Línea: etiqueta arriba del punto. Barra: justo sobre el borde.
            const offset = esLinea ? -10 : -6;
            ctx.fillText(v.toFixed(2), x, y + offset);
          });
        });
        ctx.restore();
      },
    };
  }

  /**
   * Plugin inline: línea horizontal punteada de meta en 4.00 con etiqueta.
   * Solo se dibuja si la meta cae dentro del rango visible del eje.
   */
  private buildMetaLinePlugin(dark: boolean): Plugin<'bar'> {
    const color = dark ? 'rgba(251, 191, 36, 0.65)' : 'rgba(217, 119, 6, 0.7)';
    const labelColor = dark ? '#fbbf24' : '#b45309';
    const META = 4.0;
    return {
      id: 'metaLine',
      afterDraw: (chart: Chart) => {
        const scaleY = chart.scales['y'];
        const area = chart.chartArea;
        if (!scaleY || !area) return;
        if (META < scaleY.min || META > scaleY.max) return;
        const y = scaleY.getPixelForValue(META);
        const { ctx } = chart;
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = color;
        ctx.moveTo(area.left, y);
        ctx.lineTo(area.right, y);
        ctx.stroke();
        ctx.setLineDash([]);
        // Etiqueta "Meta 4.0" a la derecha.
        ctx.font =
          '600 10px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = labelColor;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText('Meta 4.0', area.right - 2, y - 3);
        ctx.restore();
      },
    };
  }

  hasChartData(): boolean {
    return (this.data()?.semestres.length ?? 0) >= 1;
  }
}
