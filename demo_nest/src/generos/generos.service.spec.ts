import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GenerosService } from './generos.service';
import { Genero } from './entities/genero.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('GenerosService', () => {
  let service: GenerosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GenerosService, { provide: getRepositoryToken(Genero), useValue: createRepositoryMock() }],
    }).compile();

    service = module.get<GenerosService>(GenerosService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });
});
