import { Routes } from '@angular/router';
import { CadastrarMovimentacao } from './pages/cadastrar-movimentacao/cadastrar-movimentacao';
import { ListaMovimentacoes } from './pages/lista-movimentacoes/lista-movimentacoes';

export const routes: Routes = [
  { path: 'cadastro', component: CadastrarMovimentacao },
  { path: 'lista', component: ListaMovimentacoes },
  { path: '', redirectTo: 'cadastro', pathMatch: 'full' }
];