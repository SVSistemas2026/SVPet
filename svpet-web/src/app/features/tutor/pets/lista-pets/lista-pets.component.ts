import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { PetService } from '../../../../core/services/pet.service';
import { PetDto, EspecieLabels } from '../../../../core/models/pet.model';
import { PagedResult } from '../../../../core/models/paginacao.model';

@Component({
  selector: 'app-lista-pets',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    TableModule, ButtonModule, InputTextModule, TagModule,
    ConfirmDialogModule, ToastModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './lista-pets.component.html'
})
export class ListaPetsComponent implements OnInit {
  private petService = inject(PetService);
  private confirm = inject(ConfirmationService);
  private toast = inject(MessageService);
  private router = inject(Router);

  resultado: PagedResult<PetDto> = { items: [], total: 0, pagina: 1, tamanhoPagina: 10, totalPaginas: 0 };
  carregando = false;
  busca = '';

  readonly especieLabels = EspecieLabels;

  ngOnInit(): void {
    this.carregar(1);
  }

  carregar(pagina: number, busca?: string): void {
    this.carregando = true;
    this.petService.meusPets({ pagina, tamanhoPagina: 10, busca }).subscribe({
      next: res => { this.resultado = res; this.carregando = false; },
      error: () => { this.carregando = false; }
    });
  }

  onLazyLoad(event: TableLazyLoadEvent): void {
    const pagina = ((event.first ?? 0) / (event.rows ?? 10)) + 1;
    this.carregar(pagina, this.busca);
  }

  onBusca(): void {
    this.carregar(1, this.busca);
  }

  editar(pet: PetDto): void {
    this.router.navigate(['/tutor/pets', pet.petId, 'editar']);
  }

  confirmarRemocao(pet: PetDto): void {
    this.confirm.confirm({
      message: `Remover ${pet.nome}?`,
      header: 'Confirmar remoção',
      icon: 'pi pi-exclamation-triangle',
      accept: () => this.remover(pet.petId)
    });
  }

  private remover(id: string): void {
    this.petService.remover(id).subscribe({
      next: () => {
        this.toast.add({ severity: 'success', summary: 'Pet removido.', life: 3000 });
        this.carregar(this.resultado.pagina);
      },
      error: () => this.toast.add({ severity: 'error', summary: 'Erro ao remover.', life: 4000 })
    });
  }
}
