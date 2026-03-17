import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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
import { Especie, EspecieLabels } from '../../../../core/models/pet.model';

@Component({
  selector: 'app-form-pet',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, InputTextModule, InputTextareaModule,
    DropdownModule, CalendarModule, CheckboxModule,
    ButtonModule, ToastModule, DividerModule
  ],
  providers: [MessageService],
  templateUrl: './form-pet.component.html'
})
export class FormPetComponent implements OnInit {
  private fb = inject(FormBuilder);
  private petService = inject(PetService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(MessageService);

  petId: string | null = null;
  salvando = false;
  carregando = false;

  readonly hoje = new Date();

  get isEdicao() { return !!this.petId; }
  get titulo() { return this.isEdicao ? 'Editar Pet' : 'Novo Pet'; }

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
    observacoes: ['', Validators.maxLength(2000)],
    fotoUrl: ['', Validators.maxLength(500)]
  });

  ngOnInit(): void {
    this.petId = this.route.snapshot.paramMap.get('id');
    if (this.petId) {
      this.carregando = true;
      this.petService.obterPorId(this.petId).subscribe({
        next: pet => {
          this.form.patchValue({
            nome: pet.nome,
            especie: pet.especie,
            raca: pet.raca ?? '',
            dataNascimento: pet.dataNascimento ? new Date(pet.dataNascimento) : null,
            ultimaVacina: pet.ultimaVacina ? new Date(pet.ultimaVacina) : null,
            ultimoVermifugo: pet.ultimoVermifugo ? new Date(pet.ultimoVermifugo) : null,
            clubinho: pet.clubinho,
            observacoes: pet.observacoes ?? '',
            fotoUrl: pet.fotoUrl ?? ''
          });
          this.carregando = false;
        },
        error: () => {
          this.carregando = false;
          this.router.navigate(['/tutor/pets']);
        }
      });
    }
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
      fotoUrl: v.fotoUrl || null
    };

    const request$ = this.isEdicao
      ? this.petService.atualizar(this.petId!, dto)
      : this.petService.criarMeuPet(dto);

    request$.subscribe({
      next: () => {
        this.salvando = false;
        this.toast.add({
          severity: 'success',
          summary: this.isEdicao ? 'Pet atualizado!' : 'Pet cadastrado!',
          life: 3000
        });
        this.router.navigate(['/tutor/pets']);
      },
      error: err => {
        this.salvando = false;
        const msg = err?.error?.detail ?? err?.error?.title ?? 'Erro ao salvar pet.';
        this.toast.add({ severity: 'error', summary: msg, life: 4000 });
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/tutor/pets']);
  }
}
