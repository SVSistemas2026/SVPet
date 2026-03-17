import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { PostService } from '../../../../core/services/post.service';
import { PostDto } from '../../../../core/models/post.model';

@Component({
  selector: 'app-form-post',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputTextModule, InputTextareaModule, CheckboxModule,
    ButtonModule, ToastModule, CardModule, DividerModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4 max-w-4xl mx-auto">
      <div class="flex align-items-center justify-content-between mb-3">
        <h2 class="m-0">{{ editando ? 'Editar Post' : 'Novo Post' }}</h2>
        <p-button label="Voltar" icon="pi pi-arrow-left" severity="secondary"
                  (onClick)="router.navigate(['/admin/blog'])" />
      </div>

      <p-card>
        <div class="flex flex-column gap-3">

          <div class="field">
            <label class="font-semibold">Título *</label>
            <input pInputText [(ngModel)]="form.titulo" class="w-full mt-1"
                   placeholder="Título do post" />
          </div>

          <div class="field">
            <label class="font-semibold">Resumo *</label>
            <textarea pInputTextarea [(ngModel)]="form.resumo" rows="2"
                      class="w-full mt-1" placeholder="Breve descrição (exibida na listagem)" [autoResize]="true"></textarea>
          </div>

          <div class="field">
            <label class="font-semibold">Conteúdo *</label>
            <p class="text-xs text-color-secondary mt-0 mb-1">HTML ou texto simples com quebras de linha.</p>
            <textarea pInputTextarea [(ngModel)]="form.conteudo" rows="16"
                      class="w-full mt-1 font-mono" style="font-size:13px"
                      placeholder="&lt;h2&gt;Título&lt;/h2&gt;&#10;&lt;p&gt;Parágrafo...&lt;/p&gt;"></textarea>
          </div>

          <div class="grid">
            <div class="col-12 md:col-8 field">
              <label class="font-semibold">URL da Foto de Destaque</label>
              <input pInputText [(ngModel)]="form.fotoUrl" class="w-full mt-1"
                     placeholder="https://..." />
            </div>
            <div class="col-12 md:col-4 field">
              <label class="font-semibold">Tags</label>
              <input pInputText [(ngModel)]="form.tags" class="w-full mt-1"
                     placeholder="cuidados,saúde,higiene" />
              <small class="text-color-secondary">Separadas por vírgula</small>
            </div>
          </div>

          <div class="flex align-items-center gap-2">
            <p-checkbox [(ngModel)]="form.publicado" [binary]="true" inputId="publicado" />
            <label for="publicado" class="font-semibold">Publicar imediatamente</label>
          </div>

          @if (form.publicado) {
            <p class="text-sm text-green-600 m-0">
              <i class="pi pi-info-circle mr-1"></i>
              O post ficará visível para tutores ao salvar.
            </p>
          }

          <p-divider />

          <div class="flex justify-content-end gap-2">
            <p-button label="Cancelar" severity="secondary"
                      (onClick)="router.navigate(['/admin/blog'])" />
            <p-button [label]="editando ? 'Salvar alterações' : 'Criar post'"
                      icon="pi pi-save" [loading]="salvando()" (onClick)="salvar()" />
          </div>
        </div>
      </p-card>
    </div>
  `
})
export class FormPostComponent implements OnInit {
  private svc = inject(PostService);
  private route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private msg = inject(MessageService);

  editando = false;
  salvando = signal(false);
  postId?: string;

  form = {
    titulo: '',
    resumo: '',
    conteudo: '',
    fotoUrl: '',
    tags: '',
    publicado: false
  };

  ngOnInit() {
    this.postId = this.route.snapshot.paramMap.get('id') ?? undefined;
    this.editando = !!this.postId;
    if (this.editando) this.carregarPost();
  }

  carregarPost() {
    this.svc.obterPorId(this.postId!).subscribe({
      next: (p: PostDto) => {
        this.form.titulo    = p.titulo;
        this.form.resumo    = p.resumo;
        this.form.conteudo  = p.conteudo;
        this.form.fotoUrl   = p.fotoUrl ?? '';
        this.form.tags      = (p.tags ?? []).join(',');
        this.form.publicado = p.publicado;
      },
      error: () => this.msg.add({ severity: 'error', summary: 'Erro ao carregar post.' })
    });
  }

  salvar() {
    if (!this.form.titulo.trim() || !this.form.resumo.trim() || !this.form.conteudo.trim()) {
      this.msg.add({ severity: 'warn', summary: 'Preencha título, resumo e conteúdo.' });
      return;
    }

    this.salvando.set(true);
    const dto = {
      titulo:    this.form.titulo.trim(),
      resumo:    this.form.resumo.trim(),
      conteudo:  this.form.conteudo,
      fotoUrl:   this.form.fotoUrl.trim() || null,
      tags:      this.form.tags.trim() || null,
      publicado: this.form.publicado
    };

    const obs = this.editando
      ? this.svc.atualizar(this.postId!, dto)
      : this.svc.criar(dto);

    obs.subscribe({
      next: () => {
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: this.editando ? 'Post atualizado.' : 'Post criado!' });
        setTimeout(() => this.router.navigate(['/admin/blog']), 800);
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' });
      }
    });
  }
}
