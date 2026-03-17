import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { PostService } from '../../../../core/services/post.service';
import { PostResumoDto } from '../../../../core/models/post.model';

@Component({
  selector: 'app-lista-blog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CardModule, ButtonModule, InputTextModule, ProgressSpinnerModule],
  template: `
    <div class="p-4 max-w-4xl mx-auto">
      <h2>Blog & Dicas</h2>

      <div class="flex gap-2 mb-4">
        <input pInputText [(ngModel)]="busca" placeholder="Buscar posts..."
               class="w-full" (keyup.enter)="carregar()" />
        <p-button icon="pi pi-search" (onClick)="carregar()" />
        @if (busca) {
          <p-button icon="pi pi-times" severity="secondary" (onClick)="limpar()" />
        }
      </div>

      @if (carregando()) {
        <div class="flex justify-content-center p-6">
          <p-progressSpinner strokeWidth="3" />
        </div>
      } @else if (posts().length === 0) {
        <p class="text-center text-color-secondary p-6">Nenhum post encontrado.</p>
      } @else {
        <div class="flex flex-column gap-4">
          @for (p of posts(); track p.postId) {
            <p-card>
              <div class="flex gap-4">
                @if (p.fotoUrl) {
                  <img [src]="p.fotoUrl" [alt]="p.titulo"
                       class="border-round" style="width:140px;height:100px;object-fit:cover;flex-shrink:0" />
                }
                <div class="flex flex-column justify-content-between flex-1">
                  <div>
                    <h3 class="mt-0 mb-1">{{ p.titulo }}</h3>
                    <p class="text-color-secondary mt-0 mb-2">{{ p.resumo }}</p>
                    <div class="flex flex-wrap gap-1 mb-2">
                      @for (tag of (p.tags ?? []); track tag) {
                        <span class="text-xs border-round px-2 py-1 surface-200 cursor-pointer"
                              (click)="filtrarTag(tag)">{{ tag }}</span>
                      }
                    </div>
                  </div>
                  <div class="flex align-items-center justify-content-between">
                    <small class="text-color-secondary">
                      {{ p.autorNome }} · {{ p.publicadoEm | date:'dd/MM/yyyy' }}
                    </small>
                    <p-button label="Ler mais" size="small" icon="pi pi-arrow-right" iconPos="right"
                              [routerLink]="['/tutor/blog', p.slug]" />
                  </div>
                </div>
              </div>
            </p-card>
          }
        </div>
      }
    </div>
  `
})
export class ListaBlogComponent implements OnInit {
  private svc = inject(PostService);

  posts = signal<PostResumoDto[]>([]);
  carregando = signal(false);
  busca = '';
  tagAtiva = '';

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.svc.listar(this.busca || undefined, this.tagAtiva || undefined).subscribe({
      next: lista => { this.posts.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  filtrarTag(tag: string) {
    this.tagAtiva = tag === this.tagAtiva ? '' : tag;
    this.carregar();
  }

  limpar() { this.busca = ''; this.tagAtiva = ''; this.carregar(); }
}
