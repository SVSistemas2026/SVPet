import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import {
  ConfiguracaoWhatsAppDto,
  SalvarConfiguracaoWhatsAppDto
} from '../../../../core/models/notificacao.model';

@Component({
  selector: 'app-config-whatsapp',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputTextModule, InputNumberModule, CheckboxModule, ButtonModule, ToastModule, CardModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4 max-w-2xl mx-auto">
      <h2>Configuração WhatsApp</h2>

      @if (cfg()) {
        <p-card>
          <div class="flex flex-column gap-3">
            <div class="field-checkbox mb-2">
              <p-checkbox [(ngModel)]="cfg()!.ativo" [binary]="true" inputId="ativo" />
              <label for="ativo" class="ml-2 font-semibold">Integração WhatsApp ativa</label>
            </div>

            <div class="field">
              <label>URL da Instância Evolution API *</label>
              <input pInputText [(ngModel)]="cfg()!.instanceUrl"
                     class="w-full mt-1" placeholder="http://localhost:8080" />
            </div>

            <div class="field">
              <label>Nome da Instância *</label>
              <input pInputText [(ngModel)]="cfg()!.instanceName"
                     class="w-full mt-1" placeholder="svpet" />
            </div>

            <div class="field">
              <label>API Key *</label>
              <input pInputText [(ngModel)]="cfg()!.apiKey"
                     class="w-full mt-1" type="password" />
            </div>

            <div class="field">
              <label>Enviar lembrete quantas horas antes?</label>
              <p-inputNumber [(ngModel)]="cfg()!.horasAntesLembrete"
                             [min]="1" [max]="72" class="mt-1" />
            </div>

            <div class="flex justify-content-end">
              <p-button label="Salvar" icon="pi pi-save"
                        [loading]="salvando()" (onClick)="salvar()" />
            </div>
          </div>
        </p-card>
      }
    </div>
  `
})
export class ConfigWhatsappComponent implements OnInit {
  private svc = inject(NotificacaoService);
  private msg = inject(MessageService);

  cfg = signal<ConfiguracaoWhatsAppDto | null>(null);
  salvando = signal(false);

  ngOnInit() {
    this.svc.obterConfiguracao().subscribe({
      next: c => this.cfg.set(c),
      error: () => this.msg.add({ severity: 'error', summary: 'Erro ao carregar configuração.' })
    });
  }

  salvar() {
    const c = this.cfg();
    if (!c) return;
    const dto: SalvarConfiguracaoWhatsAppDto = {
      instanceUrl: c.instanceUrl,
      apiKey: c.apiKey,
      instanceName: c.instanceName,
      horasAntesLembrete: c.horasAntesLembrete,
      ativo: c.ativo
    };
    this.salvando.set(true);
    this.svc.salvarConfiguracao(dto).subscribe({
      next: updated => {
        this.cfg.set(updated);
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: 'Configuração salva.' });
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' });
      }
    });
  }
}
