import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TutorService } from '../../../core/services/tutor.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, InputTextModule, InputMaskModule, ButtonModule, ToastModule
  ],
  providers: [MessageService],
  templateUrl: './perfil.component.html'
})
export class PerfilComponent implements OnInit {
  private fb = inject(FormBuilder);
  private tutorService = inject(TutorService);
  private toast = inject(MessageService);

  carregando = false;
  salvando = false;

  form = this.fb.group({
    telefone: ['', Validators.maxLength(20)],
    cep: [''],
    logradouro: ['', Validators.maxLength(200)],
    numero: ['', Validators.maxLength(20)],
    complemento: ['', Validators.maxLength(100)],
    bairro: ['', Validators.maxLength(100)],
    cidade: ['', Validators.maxLength(100)],
    estado: ['', [Validators.maxLength(2), Validators.minLength(2)]]
  });

  ngOnInit(): void {
    this.carregando = true;
    this.tutorService.meuPerfil().subscribe({
      next: tutor => {
        this.form.patchValue({
          telefone: tutor.telefone ?? '',
          cep: tutor.cep ?? '',
          logradouro: tutor.logradouro ?? '',
          numero: tutor.numero ?? '',
          complemento: tutor.complemento ?? '',
          bairro: tutor.bairro ?? '',
          cidade: tutor.cidade ?? '',
          estado: tutor.estado ?? ''
        });
        this.carregando = false;
      },
      error: () => { this.carregando = false; }
    });
  }

  salvar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.salvando = true;
    const v = this.form.value;

    this.tutorService.atualizarMeuPerfil({
      telefone: v.telefone || null,
      cep: v.cep || null,
      logradouro: v.logradouro || null,
      numero: v.numero || null,
      complemento: v.complemento || null,
      bairro: v.bairro || null,
      cidade: v.cidade || null,
      estado: v.estado || null
    }).subscribe({
      next: () => {
        this.salvando = false;
        this.toast.add({ severity: 'success', summary: 'Perfil atualizado!', life: 3000 });
      },
      error: () => {
        this.salvando = false;
        this.toast.add({ severity: 'error', summary: 'Erro ao salvar perfil.', life: 4000 });
      }
    });
  }
}
