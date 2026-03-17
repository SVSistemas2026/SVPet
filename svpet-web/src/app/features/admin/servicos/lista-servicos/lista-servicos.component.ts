import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { BadgeModule } from 'primeng/badge';
import { ServicoService } from '../../../../core/services/servico.service';
import { ServicoDto } from '../../../../core/models/servico.model';

@Component({
  selector: 'app-lista-servicos',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    TableModule, ButtonModule, TagModule, ToastModule, ConfirmDialogModule, BadgeModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="p-4">
      <div class="flex justify-content-between align-items-center mb-3">
        <h2 class="m-0">Serviços</h2>
        <a routerLink="/admin/servicos/novo">
          <p-button label="Novo Serviço" icon="pi pi-plus" />
        </a>
      </div>

      <p-table [value]="servicos()" [loading]="carregando()"
               responsiveLayout="scroll" emptyMessage="Nenhum serviço cadastrado.">
        <ng-template pTemplate="header">
          <tr>
            <th>Nome</th>
            <th>Preço</th>
            <th>Duração</th>
            <th>Status</th>
            <th></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-s>
          <tr>
            <td>
              <div class="font-semibold">{{ s.nome }}</div>
              @if (s.descricao) {
                <div class="text-sm text-color-secondary">{{ s.descricao }}</div>
              }
            </td>
            <td>{{ s.preco | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</td>
            <td>{{ s.duracaoMinutos }} min</td>
            <td>
              <p-tag [value]="s.ativo ? 'Ativo' : 'Inativo'"
                     [severity]="s.ativo ? 'success' : 'secondary'" />
            </td>
            <td>
              <div class="flex gap-1">
                <a [routerLink]="['/admin/servicos', s.servicoId, 'editar']">
                  <p-button icon="pi pi-pencil" severity="secondary" size="small" />
                </a>
                <p-button icon="pi pi-trash" severity="danger" size="small"
                  (onClick)="remover(s)" />
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ListaServicosComponent implements OnInit {
  private svc = inject(ServicoService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);

  servicos = signal<ServicoDto[]>([]);
  carregando = signal(false);

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.svc.listar(false).subscribe({
      next: lista => { this.servicos.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  remover(s: ServicoDto) {
    this.confirm.confirm({
      message: `Remover o serviço "${s.nome}"?`,
      accept: () => {
        this.svc.remover(s.servicoId).subscribe({
          next: () => {
            this.msg.add({ severity: 'success', summary: 'Serviço removido.' });
            this.carregar();
          },
          error: () => this.msg.add({ severity: 'error', summary: 'Erro ao remover.' })
        });
      }
    });
  }
}
