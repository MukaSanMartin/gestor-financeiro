import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CadastrarMovimentacao } from './cadastrar-movimentacao';

describe('CadastrarMovimentacao', () => {
  let component: CadastrarMovimentacao;
  let fixture: ComponentFixture<CadastrarMovimentacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastrarMovimentacao],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CadastrarMovimentacao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
