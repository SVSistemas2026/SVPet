import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { TutorService } from '../../../../core/services/tutor.service';
import { PetService } from '../../../../core/services/pet.service';
import { TutorDto } from '../../../../core/models/tutor.model';
import { PetDto, EspecieLabels } from '../../../../core/models/pet.model';
import { PagedResult } from '../../../../core/models/paginacao.model';

@Component({
  selector: 'app-detalhe-tutor',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    CardModule, TableModule, TagModule, ButtonModule, DividerModule, TooltipModule
  ],
  templateUrl: './detalhe-tutor.component.html'
})
export class DetalheTutorComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private tutorService = inject(TutorService);
  private petService = inject(PetService);

  tutor: TutorDto | null = null;
  pets: PagedResult<PetDto> = { items: [], total: 0, pagina: 1, tamanhoPagina: 50, totalPaginas: 0 };
  carregando = false;

  readonly especieLabels = EspecieLabels;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.carregando = true;

    this.tutorService.obterPorId(id).subscribe({
      next: tutor => {
        this.tutor = tutor;
        this.petService.listarPorTutor(id, { pagina: 1, tamanhoPagina: 50 }).subscribe({
          next: pets => { this.pets = pets; this.carregando = false; },
          error: () => { this.carregando = false; }
        });
      },
      error: () => { this.carregando = false; }
    });
  }
}
