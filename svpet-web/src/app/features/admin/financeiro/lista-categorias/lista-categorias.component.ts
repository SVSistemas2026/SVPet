import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { FinanceiroService } from '../../../../core/services/financeiro.service';
import {
  CategoriaFinanceiraDto, TipoLancamento
} from '../../../../core/models/financeiro.model';

@Component({
  selector: 'app-lista-categorias',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    TableModule, ButtonModule, TagModule, ToastModule, ConfirmDialogModule,
    DialogModule, InputTextModule, DropdownModule, CheckboxModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />

    <!-- Dialog nova/editar categoria -->
    <p-dialog [(visible)]="dialogVisivel" [header]="editandoId ? 'Editar Categoria' : 'Nova Categoria'"
              [modal]="true" [style]="{width:'400px'}">
      <div class="flex flex-column gap-3 pt-2">
        <div class="field">
          <label>Nome *</label>
          <input pInputText [(ngModel)]="form.nome" class="w-full mt-1" />
        </div>
        <div class="field">
          <label>Tipo *</label>
          <p-dropdown [options]="tipoOpcoes" [(ngModel)]="form.tipo" optionLabel="label"
                      optionValue="value" class="w-full mt-1" [disabled]="!!editandoId" />
        </div>
        @if (editandoId) {
          <div class="flex align-items-center gap-2">
            <p-checkbox [(ngModel)]="form.ativo" [binary]="true" inputId="ativo" />
            <label for="ativo">Ativo</label>
          </div>
        }
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancelar" severity="secondary" (onClick)="fecharDialog()" />
        <p-button [label]="editandoId ? 'Salvar' : 'Criar'" icon="pi pi-save"
                  [loading]="salvando()" (onClick)="salvar()" />
      </ng-template>
    </p-dialog>

    <div class="p-4">
      <div class="flex align-items-center justify-content-between mb-3">
        <h2 class="m-0">Categorias Financeiras</h2>
        <p-button label="Nova Categoria" icon="pi pi-plus" (onClick)="abrirDialog()" />
      </div>

      <p-table [value]="categorias()" [loading]="carregando()" responsiveLayout="scroll"
               emptyMessage="Nenhuma categoria encontrada.">
        <ng-template pTemplate="header">
          <tr>
            <th>Nome</th>
            <th>Tipo</th>
            <th>Status</th>
            <th style="width:100px"></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-c>
          <tr>
            <td>{{ c.nome }}</td>
            <td>
              <p-tag [value]="c.tipoLabel"
                     [severity]="c.tipo === 1 ? 'success' : 'danger'" />
            </td>
            <td>
              <p-tag [value]="c.ativo ? 'Ativa' : 'Inativa'"
                     [severity]="c.ativo ? 'success' : 'secondary'" />
            </td>
            <td>
              <div class="flex gap-1 justify-content-end">
                <p-button icon="pi pi-pencil" size="small" severity="secondary"
                          (onClick)="abrirDialog(c)" />
                <p-button icon="pi pi-trash" size="small" severity="danger"
                          (onClick)="confirmarRemocao(c)" />
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ListaCategoriasComponent implements OnInit {
  private svc = inject(FinanceiroService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);

  categorias = signal<CategoriaFinanceiraDto[]>([]);
  carregando = signal(false);
  salvando = signal(false);
  dialogVisivel = false;
  editandoId: string | null = null;

  tipoOpcoes = [
    { label: 'Receita', value: TipoLancamento.Receita },
    { label: 'Despesa', value: TipoLancamento.Despesa }
  ];

  form = { nome: '', tipo: TipoLancamento.Receita, ativo: true };

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.svc.listarCategorias().subscribe({
      next: lista => { this.categorias.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  abrirDialog(cat?: CategoriaFinanceiraDto) {
    if (cat) {
      this.editandoId = cat.categoriaId;
      this.form = { nome: cat.nome, tipo: cat.tipo, ativo: cat.ativo };
    } else {
      this.editandoId = null;
      this.form = { nome: '', tipo: TipoLancamento.Receita, ativo: true };
    }
    this.dialogVisivel = true;
  }

  fecharDialog() { this.dialogVisivel = false; }

  salvar() {
    if (!this.form.nome.trim()) {
      this.msg.add({ severity: 'warn', summary: 'Informe o nome da categoria.' });
      return;
    }
    this.salvando.set(true);
    const obs = this.editandoId
      ? this.svc.atualizarCategoria(this.editandoId, { nome: this.form.nome, tipo: this.form.tipo, ativo: this.form.ativo })
      : this.svc.criarCategoria({ nome: this.form.nome, tipo: this.form.tipo });

    obs.subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharDialog();
        this.msg.add({ severity: 'success', summary: 'Categoria salva.' });
        this.carregar();
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' });
      }
    });
  }

  confirmarRemocao(c: CategoriaFinanceiraDto) {
    this.confirm.confirm({
      message: `Remover a categoria "${c.nome}"? Esta ação não pode ser desfeita se não houver lançamentos vinculados.`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.svc.removerCategoria(c.categoriaId).subscribe({
          next: () => {
            this.msg.add({ severity: 'success', summary: 'Categoria removida.' });
            this.carregar();
          },
          error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao remover.' })
        });
      }
    });
  }
}
