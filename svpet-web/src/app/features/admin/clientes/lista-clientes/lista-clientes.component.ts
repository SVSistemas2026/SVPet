import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { SkeletonModule } from 'primeng/skeleton';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ClienteService } from '../../../../core/services/cliente.service';
import { ClienteComPetsDto, PetResumoClienteDto } from '../../../../core/models/cliente.model';
import { EspecieLabels } from '../../../../core/models/pet.model';

@Component({
  selector: 'app-lista-clientes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    ButtonModule, InputTextModule, TagModule, TooltipModule,
    SkeletonModule, PaginatorModule
  ],
  styles: [`
    .grid-clientes { border: 1px solid var(--surface-border); border-radius: 8px; overflow: hidden; }

    .row-header {
      display: grid;
      grid-template-columns: 2.5fr 2fr 1.5fr 1fr 80px;
      background: var(--surface-100);
      padding: 0.5rem 1rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-color-secondary);
      text-transform: uppercase;
      letter-spacing: .05em;
      border-bottom: 1px solid var(--surface-border);
    }

    .row-tutor {
      display: grid;
      grid-template-columns: 2.5fr 2fr 1.5fr 1fr 80px;
      align-items: center;
      padding: 0.75rem 1rem;
      background: var(--surface-0);
      border-top: 2px solid var(--primary-200);
      gap: 0.5rem;
      cursor: default;
    }
    .row-tutor:not(:first-of-type) { border-top: 2px solid var(--primary-200); }

    .row-pet {
      display: grid;
      grid-template-columns: 2.5fr 2fr 1.5fr 1fr 80px;
      align-items: center;
      padding: 0.4rem 1rem 0.4rem 2.5rem;
      background: var(--surface-50);
      border-top: 1px solid var(--surface-border);
      font-size: 0.875rem;
      gap: 0.5rem;
    }

    .row-pet-empty {
      padding: 0.4rem 1rem 0.4rem 2.5rem;
      background: var(--surface-50);
      border-top: 1px solid var(--surface-border);
      font-size: 0.8rem;
      color: var(--text-color-secondary);
      font-style: italic;
    }

    .tutor-nome { font-weight: 600; font-size: 0.95rem; }
    .tutor-email { font-size: 0.8rem; color: var(--text-color-secondary); }
    .pet-prefix { color: var(--text-color-secondary); margin-right: 4px; font-size: 0.7rem; }

    @media (max-width: 768px) {
      .row-header, .row-tutor, .row-pet {
        grid-template-columns: 1fr 1fr 60px;
      }
      .col-hide-sm { display: none; }
    }
  `],
  template: `
    <div class="flex align-items-center justify-content-between mb-3">
      <span class="text-color-secondary text-sm">
        {{ total() }} cliente{{ total() !== 1 ? 's' : '' }} cadastrado{{ total() !== 1 ? 's' : '' }}
      </span>
      <div class="flex gap-2 align-items-center">
        <span class="p-input-icon-left">
          <i class="pi pi-search"></i>
          <input pInputText [(ngModel)]="busca" (keyup.enter)="pesquisar()"
                 placeholder="Buscar por nome, e-mail ou pet..." class="w-18rem" />
        </span>
        <a routerLink="/admin/clientes/novo">
          <p-button icon="pi pi-plus" label="Novo Cliente" />
        </a>
      </div>
    </div>

    <!-- Grid agrupado -->
    @if (carregando()) {
      <div class="flex flex-column gap-2">
        @for (i of [1,2,3,4,5]; track i) {
          <p-skeleton height="3rem" />
          <p-skeleton height="2.2rem" styleClass="ml-4" />
        }
      </div>
    } @else if (clientes().length === 0) {
      <div class="flex flex-column align-items-center justify-content-center py-8 gap-3">
        <i class="pi pi-users text-5xl text-color-secondary"></i>
        <p class="text-color-secondary m-0">Nenhum cliente encontrado.</p>
        <a routerLink="/admin/clientes/novo">
          <p-button label="Cadastrar primeiro cliente" icon="pi pi-plus" severity="secondary" />
        </a>
      </div>
    } @else {
      <div class="grid-clientes">

        <!-- Cabeçalho -->
        <div class="row-header">
          <span>Tutor / Pet</span>
          <span>E-mail / Contato</span>
          <span class="col-hide-sm">Localidade</span>
          <span>Clubinho</span>
          <span></span>
        </div>

        <!-- Linhas -->
        @for (cli of clientes(); track cli.tutorId) {

          <!-- Linha do tutor -->
          <div class="row-tutor">
            <div class="flex flex-column gap-0">
              <span class="tutor-nome">
                <i class="pi pi-user text-primary mr-1 text-xs"></i>{{ cli.nome }}
              </span>
              <span class="tutor-email">{{ cli.totalPets }} pet{{ cli.totalPets !== 1 ? 's' : '' }}</span>
            </div>
            <div class="flex flex-column gap-0">
              <span class="text-sm">{{ cli.email }}</span>
              <span class="text-xs text-color-secondary">{{ cli.telefone ?? '—' }}</span>
            </div>
            <span class="col-hide-sm text-sm">
              {{ cli.cidade ? cli.cidade + (cli.estado ? '/' + cli.estado : '') : '—' }}
            </span>
            <span></span>
            <div class="flex gap-1 justify-content-end">
              <a [routerLink]="['/admin/tutores', cli.tutorId]"
                 pTooltip="Ver detalhe do tutor" tooltipPosition="left">
                <p-button icon="pi pi-eye" [text]="true" size="small" severity="secondary" />
              </a>
              <a [routerLink]="['/admin/tutores', cli.tutorId, 'pets', 'novo']"
                 pTooltip="Adicionar pet" tooltipPosition="left">
                <p-button icon="pi pi-plus" [text]="true" size="small" />
              </a>
            </div>
          </div>

          <!-- Linhas dos pets -->
          @for (pet of cli.pets; track pet.petId) {
            <div class="row-pet">
              <div class="flex align-items-center gap-1">
                <span class="pet-prefix">↳</span>
                <span class="font-medium">{{ pet.nome }}</span>
                <p-tag [value]="especieLabels[pet.especie]" severity="info"
                       styleClass="text-xs ml-1" />
                @if (pet.raca) {
                  <span class="text-color-secondary text-xs">· {{ pet.raca }}</span>
                }
              </div>
              <span class="text-color-secondary text-xs">
                {{ pet.idadeAnos != null ? pet.idadeAnos + ' ano(s)' : '—' }}
              </span>
              <span class="col-hide-sm text-xs text-color-secondary">
                @if (pet.ultimaVacina) { Vac: {{ pet.ultimaVacina | date:'MM/yyyy' }} }
              </span>
              <div>
                @if (pet.clubinho) {
                  <p-tag value="Sim" severity="success" styleClass="text-xs" />
                }
              </div>
              <div class="flex justify-content-end">
                <a [routerLink]="['/admin/tutores', cli.tutorId, 'pets', pet.petId]"
                   pTooltip="Prontuário" tooltipPosition="left">
                  <p-button icon="pi pi-file-edit" [text]="true" size="small" severity="secondary" />
                </a>
              </div>
            </div>
          }

          <!-- Sem pets -->
          @if (cli.pets.length === 0) {
            <div class="row-pet-empty">
              <span class="pet-prefix">↳</span> Nenhum pet cadastrado ainda.
            </div>
          }

        }
      </div>

      <!-- Paginador -->
      @if (total() > tamanhoPagina) {
        <p-paginator
          [rows]="tamanhoPagina"
          [totalRecords]="total()"
          (onPageChange)="onPage($event)"
          styleClass="mt-3 p-0 justify-content-center"
          [rowsPerPageOptions]="[20, 50, 100]" />
      }
    }
  `
})
export class ListaClientesComponent implements OnInit {
  private svc = inject(ClienteService);

  clientes  = signal<ClienteComPetsDto[]>([]);
  total     = signal(0);
  carregando = signal(false);

  busca = '';
  pagina = 1;
  tamanhoPagina = 20;

  readonly especieLabels = EspecieLabels;

  ngOnInit(): void { this.carregar(); }

  carregar(): void {
    this.carregando.set(true);
    this.svc.listar({ pagina: this.pagina, tamanhoPagina: this.tamanhoPagina, busca: this.busca || undefined }).subscribe({
      next: r => {
        this.clientes.set(r.items);
        this.total.set(r.total);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }

  pesquisar(): void {
    this.pagina = 1;
    this.carregar();
  }

  onPage(e: PaginatorState): void {
    this.pagina = (e.page ?? 0) + 1;
    this.tamanhoPagina = e.rows ?? 20;
    this.carregar();
  }
}
