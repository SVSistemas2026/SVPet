import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { PostService } from '../../../../core/services/post.service';
import { PostDto } from '../../../../core/models/post.model';

@Component({
  selector: 'app-detalhe-post',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, DividerModule, ProgressSpinnerModule],
  template: `
    <div class="p-4 max-w-3xl mx-auto">
      <p-button label="Voltar ao Blog" icon="pi pi-arrow-left" severity="secondary"
                routerLink="/tutor/blog" class="mb-3" />

      @if (carregando()) {
        <div class="flex justify-content-center p-6">
          <p-progressSpinner strokeWidth="3" />
        </div>
      } @else if (post()) {
        <!-- Foto destaque -->
        @if (post()!.fotoUrl) {
          <img [src]="post()!.fotoUrl" [alt]="post()!.titulo"
               class="w-full border-round mb-4" style="max-height:320px;object-fit:cover" />
        }

        <!-- Cabeçalho -->
        <h1 class="mt-0 mb-2">{{ post()!.titulo }}</h1>
        <p class="text-color-secondary mt-0 mb-1">
          <i class="pi pi-user mr-1"></i>{{ post()!.autorNome }}
          <span class="mx-2">·</span>
          <i class="pi pi-calendar mr-1"></i>{{ post()!.publicadoEm | date:'dd/MM/yyyy' }}
        </p>

        <!-- Tags -->
        @if (post()!.tags?.length) {
          <div class="flex flex-wrap gap-1 mb-3">
            @for (tag of post()!.tags!; track tag) {
              <span class="text-sm border-round px-2 py-1 surface-200">{{ tag }}</span>
            }
          </div>
        }

        <p-divider />

        <!-- Conteúdo HTML sanitizado -->
        <div class="line-height-3" [innerHTML]="conteudoHtml()"></div>
      } @else {
        <p class="text-center text-color-secondary p-6">Post não encontrado.</p>
      }
    </div>
  `
})
export class DetalhePostComponent implements OnInit {
  private svc = inject(PostService);
  private route = inject(ActivatedRoute);
  private sanitizer = inject(DomSanitizer);

  post = signal<PostDto | null>(null);
  conteudoHtml = signal<SafeHtml>('');
  carregando = signal(true);

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.svc.obterPorSlug(slug).subscribe({
      next: p => {
        this.post.set(p);
        this.conteudoHtml.set(this.sanitizer.bypassSecurityTrustHtml(p.conteudo));
        this.carregando.set(false);
      },
      error: () => { this.carregando.set(false); }
    });
  }
}
