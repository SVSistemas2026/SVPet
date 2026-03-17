import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { TemplateNotificacaoDto } from '../../../../core/models/notificacao.model';

@Component({
  selector: 'app-templates-notificacao',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputTextareaModule, CheckboxModule, ButtonModule, ToastModule, CardModule, TagModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4">
      <h2>Templates de Notificação</h2>
      <p class="text-color-secondary mb-4">
        Variáveis disponíveis:
        <code>{{'{{'}}tutor_nome{{'}}'}}</code>,
        <code>{{'{{'}}pet_nome{{'}}'}}</code>,
        <code>{{'{{'}}servico_nome{{'}}'}}</code>,
        <code>{{'{{'}}data_hora{{'}}'}}</code>,
        <code>{{'{{'}}motivo_cancelamento{{'}}'}}</code>
      </p>

      <div class="flex flex-column gap-4">
        @for (t of templates(); track t.id) {
          <p-card>
            <div class="flex align-items-center justify-content-between mb-3">
              <div class="flex align-items-center gap-2">
                <span class="font-semibold text-lg">{{ t.eventoLabel }}</span>
                <p-tag [value]="t.ativo ? 'Ativo' : 'Inativo'"
                       [severity]="t.ativo ? 'success' : 'secondary'" />
              </div>
              <div class="flex align-items-center gap-2">
                <p-checkbox [(ngModel)]="t.ativo" [binary]="true" />
                <label class="text-sm">Ativo</label>
              </div>
            </div>
            <textarea pInputTextarea [(ngModel)]="t.mensagem"
                      rows="5" class="w-full"></textarea>
            <div class="flex justify-content-end mt-2">
              <p-button label="Salvar" size="small" icon="pi pi-save"
                        [loading]="salvandoId() === t.id"
                        (onClick)="salvar(t)" />
            </div>
          </p-card>
        }
      </div>
    </div>
  `
})
export class TemplatesNotificacaoComponent implements OnInit {
  private svc = inject(NotificacaoService);
  private msg = inject(MessageService);

  templates = signal<TemplateNotificacaoDto[]>([]);
  salvandoId = signal<number | null>(null);

  ngOnInit() {
    this.svc.listarTemplates().subscribe({
      next: lista => this.templates.set(lista),
      error: () => this.msg.add({ severity: 'error', summary: 'Erro ao carregar templates.' })
    });
  }

  salvar(t: TemplateNotificacaoDto) {
    this.salvandoId.set(t.id);
    this.svc.salvarTemplate(t.id, { mensagem: t.mensagem, ativo: t.ativo }).subscribe({
      next: updated => {
        this.templates.update(list => list.map(x => x.id === t.id ? updated : x));
        this.salvandoId.set(null);
        this.msg.add({ severity: 'success', summary: `Template "${t.eventoLabel}" salvo.` });
      },
      error: (err) => {
        this.salvandoId.set(null);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' });
      }
    });
  }
}
