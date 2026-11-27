
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Movimentacao } from '../../models/movimentacao';
import { MovimentacaoService } from '../../services/movimentacao';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-cadastrar-movimentacao',
  templateUrl: './cadastrar-movimentacao.html',
  styleUrl: './cadastrar-movimentacao.css',
})
export class CadastrarMovimentacao {

  constructor(
    private movimentacaoService: MovimentacaoService,
    private cd: ChangeDetectorRef
  ) {}

  movimentacao: Movimentacao = this.novaMovimentacao();

  error: boolean = false;
  success: boolean = false;
  errorText: string = '';
  successText: string = '';

  categorias: string[] = [
    'Trabalho',
    'Moradia',
    'Alimentação',
    'Transporte',
    'Saúde',
    'Lazer',
    'Outros'
  ];

  novaMovimentacao(): Movimentacao {
    return {
      descricao: '',
      tipo: 'despesa',
      categoria: 'Alimentação',
      valor: 0,
      data: new Date().toISOString().substring(0, 10)
    };
  }

  adicionar() {

    this.error = false;
    this.success = false;

    if (this.movimentacao.descricao.trim().length < 2) {
      this.errorText = 'Informe uma descrição válida.';
      this.error = true;
      return;
    }

    if (!this.movimentacao.valor || this.movimentacao.valor < 0.01) {
      this.errorText = 'Informe um valor maior que zero.';
      this.error = true;
      return;
    }

    if (!this.movimentacao.data) {
      this.errorText = 'Informe uma data.';
      this.error = true;
      return;
    }

    this.movimentacao.descricao = this.movimentacao.descricao.trim();

    this.movimentacaoService.adicionar(this.movimentacao).subscribe({
      next: () => {
        this.successText = this.movimentacao.descricao + ' cadastrada.';
        this.success = true;
        this.movimentacao = this.novaMovimentacao();
        this.cd.markForCheck();
      },
      error: erro => {
        this.errorText = 'Erro ao cadastrar movimentação: ' + erro.message;
        this.error = true;
        this.cd.markForCheck();
      }
    });
  }
}