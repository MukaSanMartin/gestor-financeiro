
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Movimentacao } from '../../models/movimentacao';
import { MovimentacaoService } from '../../services/movimentacao';

@Component({
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-lista-movimentacoes',
  templateUrl: './lista-movimentacoes.html',
  styleUrl: './lista-movimentacoes.css',
})
export class ListaMovimentacoes implements OnInit {

  constructor(
    public movimentacaoService: MovimentacaoService,
    private cd: ChangeDetectorRef
  ) {}

  movimentacoes: Movimentacao[] = [];

  categorias: string[] = [
    'Todas',
    'Trabalho',
    'Moradia',
    'Alimentação',
    'Transporte',
    'Saúde',
    'Lazer',
    'Outros'
  ];

  filtroCategoria: string = 'Todas';
  filtroTipo: string = 'Todos';
  busca: string = '';

  carregando: boolean = false;
  erro: string = '';
  mensagem: string = '';

  editandoId: string | null = null;
  edicao: Movimentacao | null = null;

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.carregando = true;
    this.erro = '';

    this.movimentacaoService.listar().subscribe({
      next: dados => {
        this.movimentacoes = dados;
        this.carregando = false;
        this.cd.markForCheck();
      },
      error: erro => {
        this.erro = 'Erro ao carregar movimentações: ' + erro.message;
        this.carregando = false;
        this.cd.markForCheck();
      }
    });
  }

  get movimentacoesFiltradas(): Movimentacao[] {
    let filtradas = this.movimentacoes;

    if (this.filtroCategoria !== 'Todas') {
      filtradas = filtradas.filter(
        m => m.categoria === this.filtroCategoria
      );
    }

    if (this.filtroTipo !== 'Todos') {
      filtradas = filtradas.filter(
        m => m.tipo === this.filtroTipo
      );
    }

    if (this.busca.trim() !== '') {
      filtradas = filtradas.filter(
        m => m.descricao.toLowerCase().includes(this.busca.toLowerCase().trim())
      );
    }

    return filtradas;
  }

  get receitas(): number {
    return this.movimentacoes
      .filter(m => m.tipo === 'receita')
      .reduce((total, m) => total + m.valor, 0);
  }

  get despesas(): number {
    return this.movimentacoes
      .filter(m => m.tipo === 'despesa')
      .reduce((total, m) => total + m.valor, 0);
  }

  get saldo(): number {
    return this.receitas - this.despesas;
  }

  get total(): number {
    return this.movimentacoes.length;
  }

  get quantidadeReceitas(): number {
    return this.movimentacoes.filter(m => m.tipo === 'receita').length;
  }

  get quantidadeDespesas(): number {
    return this.movimentacoes.filter(m => m.tipo === 'despesa').length;
  }

  corCategoria(categoria: string): string {
    const cores: { [key: string]: string } = {
      'Trabalho': '#2563eb',
      'Moradia': '#9333ea',
      'Alimentação': '#ea580c',
      'Transporte': '#0891b2',
      'Saúde': '#16a34a',
      'Lazer': '#db2777',
      'Outros': '#64748b'
    };

    return cores[categoria] || '#64748b';
  }

  get despesasPorCategoria(): {
    categoria: string;
    valor: number;
    percentual: number;
    cor: string;
  }[] {
    const categorias = [...new Set(
      this.movimentacoes
        .filter(m => m.tipo === 'despesa')
        .map(m => m.categoria)
    )];

    return categorias.map(categoria => {
      const valor = this.movimentacoes
        .filter(m => m.tipo === 'despesa' && m.categoria === categoria)
        .reduce((total, m) => total + m.valor, 0);

      return {
        categoria,
        valor,
        percentual: this.despesas > 0
          ? (valor / this.despesas) * 100
          : 0,
        cor: this.corCategoria(categoria)
      };
    }).filter(m => m.valor > 0);
  }

  get graficoPizza(): string {
    if (this.despesasPorCategoria.length === 0) {
      return '#e5e7eb';
    }

    let inicio = 0;

    const fatias = this.despesasPorCategoria.map(item => {
      const fim = inicio + item.percentual;
      const fatia = `${item.cor} ${inicio}% ${fim}%`;

      inicio = fim;

      return fatia;
    });

    return `conic-gradient(${fatias.join(', ')})`;
  }

  iniciarEdicao(movimentacao: Movimentacao) {
    if (!movimentacao._id) {
      return;
    }

    this.editandoId = movimentacao._id;

    this.edicao = {
      ...movimentacao,
      data: movimentacao.data.substring(0, 10)
    };
  }

  salvarEdicao() {
    if (!this.editandoId || !this.edicao) {
      return;
    }

    if (this.edicao.descricao.trim().length < 2) {
      alert('Informe uma descrição válida.');
      return;
    }

    if (this.edicao.valor < 0.01) {
      alert('Informe um valor maior que zero.');
      return;
    }

    this.edicao.descricao = this.edicao.descricao.trim();

    this.movimentacaoService.atualizar(
      this.editandoId,
      this.edicao
    ).subscribe({
      next: () => {
        this.cancelarEdicao();
        this.mensagem = 'Movimentação atualizada com sucesso.';
        this.cd.markForCheck();
        this.carregar();
      },
      error: erro => {
        alert('Erro ao atualizar: ' + erro.message);
        this.cd.markForCheck();
      }
    });
  }

  cancelarEdicao() {
    this.editandoId = null;
    this.edicao = null;
  }

  excluir(id?: string) {
    if (!id) {
      return;
    }

    if (!confirm('Deseja realmente excluir esta movimentação?')) {
      return;
    }

    this.movimentacaoService.remover(id).subscribe({
      next: () => {
        this.mensagem = 'Movimentação excluída com sucesso.';
        this.cd.markForCheck();
        this.carregar();
      },
      error: erro => {
        alert('Erro ao excluir: ' + erro.message);
        this.cd.markForCheck();
      }
    });
  }
}