import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';
import { PetService } from '../../../../core/services/pet.service';
import { TutorService } from '../../../../core/services/tutor.service';
import { Especie, EspecieLabels } from '../../../../core/models/pet.model';
import { TutorDto } from '../../../../core/models/tutor.model';

@Component({
  selector: 'app-admin-form-pet',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    CardModule, InputTextModule, InputTextareaModule,
    DropdownModule, CalendarModule, CheckboxModule,
    ButtonModule, ToastModule, DividerModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />

    @if (carregando) {
      <div class="flex justify-content-center p-6">
        <i class="pi pi-spin pi-spinner text-4xl text-primary"></i>
      </div>
    } @else {
      <div class="flex align-items-center gap-2 mb-3">
        <a [routerLink]="['/admin/tutores', tutorId]">
          <p-button icon="pi pi-arrow-left" severity="secondary" [text]="true" label="Voltar" />
        </a>
        <h2 class="m-0">Novo Pet{{ tutor ? ' — ' + tutor.nome : '' }}</h2>
      </div>

      <p-card styleClass="max-w-2xl">
        <form [formGroup]="form" (ngSubmit)="salvar()" class="flex flex-column gap-3">

          <div class="grid">

            <div class="col-12 md:col-8 flex flex-column gap-1">
              <label class="font-medium">Nome <span class="text-red-500">*</span></label>
              <input pInputText formControlName="nome" placeholder="Ex: Rex" class="w-full"
                     [class.ng-invalid]="form.get('nome')?.invalid && form.get('nome')?.touched" />
              @if (form.get('nome')?.invalid && form.get('nome')?.touched) {
                <small class="p-error">Nome é obrigatório (máx. 100 caracteres).</small>
              }
            </div>

            <div class="col-12 md:col-4 flex flex-column gap-1">
              <label class="font-medium">Espécie <span class="text-red-500">*</span></label>
              <p-dropdown
                formControlName="especie"
                [options]="especieOpcoes"
                optionLabel="label"
                optionValue="value"
                placeholder="Selecione"
                styleClass="w-full"
                [class.ng-invalid]="form.get('especie')?.invalid && form.get('especie')?.touched" />
              @if (form.get('especie')?.invalid && form.get('especie')?.touched) {
                <small class="p-error">Selecione uma espécie.</small>
              }
            </div>

            <div class="col-12 md:col-6 flex flex-column gap-1">
              <label class="font-medium">Raça</label>
              <input pInputText formControlName="raca" placeholder="Ex: Labrador" class="w-full" />
            </div>

            <div class="col-12 md:col-6 flex flex-column gap-1">
              <label class="font-medium">Data de Nascimento</label>
              <p-calendar
                formControlName="dataNascimento"
                dateFormat="dd/mm/yy"
                [maxDate]="hoje"
                [showIcon]="true"
                styleClass="w-full"
                inputStyleClass="w-full"
                placeholder="DD/MM/AAAA" />
            </div>

            <p-divider styleClass="col-12 my-1" />

            <div class="col-12 md:col-6 flex flex-column gap-1">
              <label class="font-medium">Última Vacina</label>
              <p-calendar
                formControlName="ultimaVacina"
                dateFormat="dd/mm/yy"
                [maxDate]="hoje"
                [showIcon]="true"
                styleClass="w-full"
                inputStyleClass="w-full"
                placeholder="DD/MM/AAAA (opcional)" />
            </div>

            <div class="col-12 md:col-6 flex flex-column gap-1">
              <label class="font-medium">Último Vermífugo</label>
              <p-calendar
                formControlName="ultimoVermifugo"
                dateFormat="dd/mm/yy"
                [maxDate]="hoje"
                [showIcon]="true"
                styleClass="w-full"
                inputStyleClass="w-full"
                placeholder="DD/MM/AAAA (opcional)" />
            </div>

            <div class="col-12 flex align-items-center gap-2 mt-1">
              <p-checkbox formControlName="clubinho" [binary]="true" inputId="clubinho" />
              <label for="clubinho" class="font-medium cursor-pointer">
                Participa do Clubinho
              </label>
            </div>

            <div class="col-12 flex flex-column gap-1">
              <label class="font-medium">Observações</label>
              <textarea
                pInputTextarea
                formControlName="observacoes"
                rows="3"
                placeholder="Alergias, preferências, cuidados especiais..."
                class="w-full"></textarea>
            </div>

          </div>

          <div class="flex gap-2 justify-content-end">
            <p-button label="Cancelar" severity="secondary" [outlined]="true"
                      type="button" (onClick)="cancelar()" />
            <p-button
              label="Cadastrar Pet"
              icon="pi pi-save"
              type="submit"
              [loading]="salvando" />
          </div>

        </form>
      </p-card>
    }
  `
})
export class AdminFormPetComponent implements OnInit {
  private fb = inject(FormBuilder);
  private petService = inject(PetService);
  private tutorService = inject(TutorService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(MessageService);

  tutorId!: string;
  tutor: TutorDto | null = null;
  salvando = false;
  carregando = true;

  readonly hoje = new Date();

  especieOpcoes = Object.entries(EspecieLabels).map(([value, label]) => ({
    label,
    value: Number(value)
  }));

  form = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    especie: [null as Especie | null, Validators.required],
    raca: ['', Validators.maxLength(100)],
    dataNascimento: [null as Date | null],
    ultimaVacina: [null as Date | null],
    ultimoVermifugo: [null as Date | null],
    clubinho: [false],
    observacoes: ['', Validators.maxLength(2000)]
  });

  ngOnInit(): void {
    this.tutorId = this.route.snapshot.paramMap.get('tutorId')!;
    this.tutorService.obterPorId(this.tutorId).subscribe({
      next: t => { this.tutor = t; this.carregando = false; },
      error: () => { this.carregando = false; this.router.navigate(['/admin/tutores']); }
    });
  }

  salvar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.salvando = true;

    const v = this.form.value;
    const toDateOnly = (d: Date | null | undefined) =>
      d ? (d as Date).toISOString().split('T')[0] : null;

    const dto = {
      nome: v.nome!,
      especie: v.especie!,
      raca: v.raca || null,
      dataNascimento: toDateOnly(v.dataNascimento),
      ultimaVacina: toDateOnly(v.ultimaVacina),
      ultimoVermifugo: toDateOnly(v.ultimoVermifugo),
      clubinho: v.clubinho ?? false,
      observacoes: v.observacoes || null,
      fotoUrl: null
    };

    this.petService.criar(this.tutorId, dto).subscribe({
      next: () => {
        this.salvando = false;
        this.toast.add({ severity: 'success', summary: 'Pet cadastrado com sucesso!', life: 3000 });
        this.router.navigate(['/admin/tutores', this.tutorId]);
      },
      error: err => {
        this.salvando = false;
        const msg = err?.error?.detail ?? err?.error?.title ?? 'Erro ao cadastrar pet.';
        this.toast.add({ severity: 'error', summary: msg, life: 4000 });
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/admin/tutores', this.tutorId]);
  }
}
