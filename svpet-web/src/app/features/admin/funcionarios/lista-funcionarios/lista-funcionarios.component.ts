import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { TooltipModule } from 'primeng/tooltip';
import { FuncionarioService } from '../../../../core/services/funcionario.service';
import { FuncionarioDto } from '../../../../core/models/funcionario.model';

@Component({
  selector: 'app-lista-funcionarios',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    TableModule, ButtonModule, TagModule, ToastModule, ConfirmDialogModule,
    DialogModule, InputTextModule, PasswordModule, TooltipModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />

    <!-- Dialog reset senha -->
    <p-dialog [(visible)]="resetDialogVisivel" header="Resetar Senha"
              [modal]="true" [style]="{width:'360px'}">
      <div class="field pt-2">
        <label class="font-semibold">Nova senha *</label>
        <p-password [(ngModel)]="novaSenha" class="w-full mt-1"
                    [toggleMask]="true" [feedback]="true" />
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancelar" severity="secondary" (onClick)="resetDialogVisivel = false" />
        <p-button label="Confirmar" icon="pi pi-key" [loading]="resetando()"
                  (onClick)="confirmarResetSenha()" />
      </ng-template>
    </p-dialog>

    <div class="p-4">
      <div class="flex align-items-center justify-content-between mb-3">
        <h2 class="m-0">Funcionários</h2>
        <p-button label="Novo Funcionário" icon="pi pi-plus"
                  routerLink="/admin/funcionarios/novo" />
      </div>

      <p-table [value]="funcionarios()" [loading]="carregando()" responsiveLayout="scroll"
               emptyMessage="Nenhum funcionário cadastrado.">
        <ng-template pTemplate="header">
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Cargo</th>
            <th>Especialidades</th>
            <th>Status</th>
            <th style="width:180px"></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-f>
          <tr>
            <td class="font-semibold">{{ f.nome }}</td>
            <td>{{ f.email }}</td>
            <td>{{ f.cargo ?? '—' }}</td>
            <td>
              @for (esp of (f.especialidades ?? []); track esp) {
                <span class="mr-1 text-xs border-round px-2 py-1 surface-200">{{ esp }}</span>
              }
            </td>
            <td>
              <p-tag [value]="f.ativo ? 'Ativo' : 'Inativo'"
                     [severity]="f.ativo ? 'success' : 'secondary'" />
            </td>
            <td>
              <div class="flex gap-1 justify-content-end">
                <p-button icon="pi pi-pencil" size="small" severity="secondary"
                          pTooltip="Editar"
                          [routerLink]="['/admin/funcionarios', f.funcionarioId, 'editar']" />
                <p-button icon="pi pi-key" size="small" severity="warning"
                          pTooltip="Resetar senha" (onClick)="abrirResetSenha(f)" />
                @if (f.ativo) {
                  <p-button icon="pi pi-ban" size="small" severity="danger"
                            pTooltip="Desativar" (onClick)="alternarAtivo(f)" />
                } @else {
                  <p-button icon="pi pi-check-circle" size="small" severity="success"
                            pTooltip="Ativar" (onClick)="alternarAtivo(f)" />
                }
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ListaFuncionariosComponent implements OnInit {
  private svc = inject(FuncionarioService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);

  funcionarios = signal<FuncionarioDto[]>([]);
  carregando = signal(false);
  resetDialogVisivel = false;
  resetando = signal(false);
  novaSenha = '';
  funcionarioResetId = '';

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.svc.listar().subscribe({
      next: lista => { this.funcionarios.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  alternarAtivo(f: FuncionarioDto) {
    const acao = f.ativo ? 'desativar' : 'ativar';
    this.confirm.confirm({
      message: `Deseja ${acao} o acesso de ${f.nome}?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        const obs = f.ativo ? this.svc.desativar(f.funcionarioId) : this.svc.ativar(f.funcionarioId);
        obs.subscribe({
          next: () => {
            this.msg.add({ severity: 'success', summary: `Funcionário ${acao}do.` });
            this.carregar();
          },
          error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro.' })
        });
      }
    });
  }

  abrirResetSenha(f: FuncionarioDto) {
    this.funcionarioResetId = f.funcionarioId;
    this.novaSenha = '';
    this.resetDialogVisivel = true;
  }

  confirmarResetSenha() {
    if (!this.novaSenha.trim()) {
      this.msg.add({ severity: 'warn', summary: 'Informe a nova senha.' });
      return;
    }
    this.resetando.set(true);
    this.svc.resetarSenha(this.funcionarioResetId, { novaSenha: this.novaSenha }).subscribe({
      next: () => {
        this.resetando.set(false);
        this.resetDialogVisivel = false;
        this.msg.add({ severity: 'success', summary: 'Senha resetada com sucesso.' });
      },
      error: (err) => {
        this.resetando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao resetar.' });
      }
    });
  }
}
