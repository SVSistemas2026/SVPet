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
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { PostService } from '../../../../core/services/post.service';
import { PostResumoDto } from '../../../../core/models/post.model';

@Component({
  selector: 'app-lista-posts',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    TableModule, ButtonModule, TagModule, ToastModule,
    ConfirmDialogModule, InputTextModule, TooltipModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="p-4">
      <div class="flex align-items-center justify-content-between mb-3">
        <h2 class="m-0">Blog — Posts</h2>
        <p-button label="Novo Post" icon="pi pi-plus" routerLink="/admin/blog/novo" />
      </div>

      <div class="flex gap-2 mb-3">
        <input pInputText [(ngModel)]="busca" placeholder="Buscar por título..."
               class="w-full" (keyup.enter)="carregar()" />
        <p-button icon="pi pi-search" (onClick)="carregar()" />
      </div>

      <p-table [value]="posts()" [loading]="carregando()" responsiveLayout="scroll"
               emptyMessage="Nenhum post encontrado.">
        <ng-template pTemplate="header">
          <tr>
            <th>Título</th>
            <th>Slug</th>
            <th>Tags</th>
            <th>Status</th>
            <th>Publicado em</th>
            <th style="width:160px"></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-p>
          <tr>
            <td class="font-semibold">{{ p.titulo }}</td>
            <td class="text-sm text-color-secondary">{{ p.slug }}</td>
            <td>
              @for (tag of (p.tags ?? []); track tag) {
                <span class="mr-1 text-xs border-round px-2 py-1 surface-200">{{ tag }}</span>
              }
            </td>
            <td>
              <p-tag [value]="p.publicado ? 'Publicado' : 'Rascunho'"
                     [severity]="p.publicado ? 'success' : 'secondary'" />
            </td>
            <td>{{ p.publicadoEm ? (p.publicadoEm | date:'dd/MM/yyyy') : '—' }}</td>
            <td>
              <div class="flex gap-1 justify-content-end">
                <p-button icon="pi pi-eye" size="small" severity="secondary"
                          [pTooltip]="'Ver no blog'"
                          [routerLink]="['/tutor/blog', p.slug]" />
                <p-button icon="pi pi-pencil" size="small" severity="secondary"
                          [routerLink]="['/admin/blog', p.postId, 'editar']" />
                @if (p.publicado) {
                  <p-button icon="pi pi-eye-slash" size="small" severity="warning"
                            pTooltip="Despublicar" (onClick)="alternarPublicacao(p)" />
                } @else {
                  <p-button icon="pi pi-send" size="small" severity="success"
                            pTooltip="Publicar" (onClick)="alternarPublicacao(p)" />
                }
                <p-button icon="pi pi-trash" size="small" severity="danger"
                          (onClick)="confirmarRemocao(p)" />
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ListaPostsComponent implements OnInit {
  private svc = inject(PostService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);

  posts = signal<PostResumoDto[]>([]);
  carregando = signal(false);
  busca = '';

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.svc.listar(this.busca || undefined, undefined, true).subscribe({
      next: lista => { this.posts.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  alternarPublicacao(p: PostResumoDto) {
    const obs = p.publicado ? this.svc.despublicar(p.postId) : this.svc.publicar(p.postId);
    obs.subscribe({
      next: () => {
        this.msg.add({ severity: 'success', summary: p.publicado ? 'Post despublicado.' : 'Post publicado!' });
        this.carregar();
      },
      error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro.' })
    });
  }

  confirmarRemocao(p: PostResumoDto) {
    this.confirm.confirm({
      message: `Remover o post "${p.titulo}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.svc.remover(p.postId).subscribe({
          next: () => {
            this.msg.add({ severity: 'success', summary: 'Post removido.' });
            this.carregar();
          },
          error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao remover.' })
        });
      }
    });
  }
}
