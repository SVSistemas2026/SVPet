import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { FinanceiroService } from '../../../../core/services/financeiro.service';
import {
  CategoriaFinanceiraDto, LancamentoDto, TipoLancamento
} from '../../../../core/models/financeiro.model';

@Component({
  selector: 'app-form-lancamento',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputTextModule, InputNumberModule, CalendarModule, DropdownModule,
    ButtonModule, ToastModule, CardModule, InputTextareaModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4 max-w-2xl mx-auto">
      <h2>{{ editando ? 'Editar Lançamento' : 'Novo Lançamento' }}</h2>

      <p-card>
        <div class="flex flex-column gap-3">

          @if (!editando) {
            <div class="field">
              <label>Tipo *</label>
              <p-dropdown [options]="tipoOpcoes" [(ngModel)]="form.tipo" optionLabel="label"
                          optionValue="value" placeholder="Selecione o tipo"
                          class="w-full mt-1" (onChange)="onTipoChange()" />
            </div>
          }

          <div class="field">
            <label>Categoria *</label>
            <p-dropdown [options]="categoriasFiltradas()" [(ngModel)]="form.categoriaId"
                        optionLabel="nome" optionValue="categoriaId"
                        placeholder="Selecione a categoria" class="w-full mt-1" />
          </div>

          <div class="field">
            <label>Descrição *</label>
            <input pInputText [(ngModel)]="form.descricao" class="w-full mt-1"
                   placeholder="Ex: Banho e tosa - Rex" />
          </div>

          <div class="grid">
            <div class="col-12 md:col-6 field">
              <label>Valor (R$) *</label>
              <p-inputNumber [(ngModel)]="form.valor" mode="currency" currency="BRL"
                             locale="pt-BR" class="w-full mt-1" [min]="0.01" />
            </div>
            <div class="col-12 md:col-6 field">
              <label>Data *</label>
              <p-calendar [(ngModel)]="dataLancamento" dateFormat="dd/mm/yy"
                          [showIcon]="true" class="w-full mt-1" />
            </div>
          </div>

          <div class="field">
            <label>Observações</label>
            <textarea pInputTextarea [(ngModel)]="form.observacoes"
                      rows="3" class="w-full mt-1"></textarea>
          </div>

          <div class="flex justify-content-end gap-2">
            <p-button label="Cancelar" severity="secondary" (onClick)="voltar()" />
            <p-button [label]="editando ? 'Salvar' : 'Criar'" icon="pi pi-save"
                      [loading]="salvando()" (onClick)="salvar()" />
          </div>
        </div>
      </p-card>
    </div>
  `
})
export class FormLancamentoComponent implements OnInit {
  private svc = inject(FinanceiroService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private msg = inject(MessageService);

  editando = false;
  salvando = signal(false);
  categorias = signal<CategoriaFinanceiraDto[]>([]);
  categoriasFiltradas = signal<CategoriaFinanceiraDto[]>([]);

  tipoOpcoes = [
    { label: 'Receita', value: TipoLancamento.Receita },
    { label: 'Despesa', value: TipoLancamento.Despesa }
  ];

  form: {
    tipo: TipoLancamento;
    categoriaId: string;
    descricao: string;
    valor: number;
    observacoes: string;
  } = { tipo: TipoLancamento.Receita, categoriaId: '', descricao: '', valor: 0, observacoes: '' };

  dataLancamento: Date = new Date();
  lancamentoId?: string;

  ngOnInit() {
    this.lancamentoId = this.route.snapshot.paramMap.get('id') ?? undefined;
    this.editando = !!this.lancamentoId;

    this.svc.listarCategorias(true).subscribe({
      next: cats => {
        this.categorias.set(cats);
        this.filtrarCategorias();
        if (this.editando) this.carregarLancamento();
      }
    });
  }

  onTipoChange() { this.filtrarCategorias(); this.form.categoriaId = ''; }

  filtrarCategorias() {
    this.categoriasFiltradas.set(
      this.categorias().filter(c => c.tipo === this.form.tipo)
    );
  }

  carregarLancamento() {
    this.svc.obterLancamento(this.lancamentoId!).subscribe({
      next: (l: LancamentoDto) => {
        this.form.tipo = l.tipo;
        this.form.categoriaId = l.categoriaId;
        this.form.descricao = l.descricao;
        this.form.valor = l.valor;
        this.form.observacoes = l.observacoes ?? '';
        const [y, m, d] = l.dataLancamento.split('-').map(Number);
        this.dataLancamento = new Date(y, m - 1, d);
        this.filtrarCategorias();
      }
    });
  }

  salvar() {
    if (!this.form.categoriaId || !this.form.descricao || !this.form.valor) {
      this.msg.add({ severity: 'warn', summary: 'Preencha todos os campos obrigatórios.' });
      return;
    }

    const dataStr = this.dataLancamento.toISOString().split('T')[0];
    this.salvando.set(true);

    if (this.editando) {
      this.svc.atualizarLancamento(this.lancamentoId!, {
        descricao: this.form.descricao,
        valor: this.form.valor,
        dataLancamento: dataStr,
        categoriaId: this.form.categoriaId,
        observacoes: this.form.observacoes || null
      }).subscribe({
        next: () => { this.salvando.set(false); this.router.navigate(['/admin/financeiro']); },
        error: (err) => { this.salvando.set(false); this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' }); }
      });
    } else {
      this.svc.criarLancamento({
        tipo: this.form.tipo,
        descricao: this.form.descricao,
        valor: this.form.valor,
        dataLancamento: dataStr,
        categoriaId: this.form.categoriaId,
        observacoes: this.form.observacoes || null
      }).subscribe({
        next: () => { this.salvando.set(false); this.router.navigate(['/admin/financeiro']); },
        error: (err) => { this.salvando.set(false); this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao criar.' }); }
      });
    }
  }

  voltar() { this.router.navigate(['/admin/financeiro']); }
}
