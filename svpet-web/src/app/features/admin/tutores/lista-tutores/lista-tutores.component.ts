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
import { TutorService } from '../../../../core/services/tutor.service';
import { TutorResumoDto } from '../../../../core/models/tutor.model';
import { PagedResult } from '../../../../core/models/paginacao.model';

@Component({
  selector: 'app-lista-tutores',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    TableModule, ButtonModule, InputTextModule, TagModule,
    ConfirmDialogModule, ToastModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './lista-tutores.component.html'
})
export class ListaTutoresComponent implements OnInit {
  private tutorService = inject(TutorService);
  private confirm = inject(ConfirmationService);
  private toast = inject(MessageService);
  private router = inject(Router);

  resultado: PagedResult<TutorResumoDto> = { items: [], total: 0, pagina: 1, tamanhoPagina: 10, totalPaginas: 0 };
  carregando = false;
  busca = '';

  ngOnInit(): void {
    this.carregar(1);
  }

  carregar(pagina: number, busca?: string): void {
    this.carregando = true;
    this.tutorService.listar({ pagina, tamanhoPagina: 10, busca }).subscribe({
      next: res => { this.resultado = res; this.carregando = false; },
      error: () => { this.carregando = false; }
    });
  }

  onLazyLoad(event: TableLazyLoadEvent): void {
    const pagina = ((event.first ?? 0) / (event.rows ?? 10)) + 1;
    this.carregar(pagina, this.busca);
  }

  onBusca(): void { this.carregar(1, this.busca); }

  verDetalhe(tutor: TutorResumoDto): void {
    this.router.navigate(['/admin/tutores', tutor.tutorId]);
  }

  confirmarRemocao(tutor: TutorResumoDto): void {
    this.confirm.confirm({
      message: `Remover o tutor ${tutor.nome}? Esta ação não pode ser desfeita.`,
      header: 'Confirmar remoção',
      icon: 'pi pi-exclamation-triangle',
      accept: () => this.remover(tutor)
    });
  }

  private remover(tutor: TutorResumoDto): void {
    this.tutorService.remover(tutor.tutorId).subscribe({
      next: () => {
        this.toast.add({ severity: 'success', summary: `${tutor.nome} removido.`, life: 3000 });
        this.carregar(this.resultado.pagina);
      },
      error: () => this.toast.add({ severity: 'error', summary: 'Erro ao remover.', life: 4000 })
    });
  }
}
