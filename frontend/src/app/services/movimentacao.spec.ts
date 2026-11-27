import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MovimentacaoService } from './movimentacao';

describe('MovimentacaoService', () => {
  let service: MovimentacaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovimentacaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should list movimentacoes with GET', () => {
    service.listar().subscribe(dados => expect(dados.length).toBe(0));
    const req = http.expectOne('http://localhost:3000/api/movimentacoes');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
