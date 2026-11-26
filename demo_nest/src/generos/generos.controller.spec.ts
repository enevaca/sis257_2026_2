import { Test, TestingModule } from '@nestjs/testing';
import { GenerosController } from './generos.controller';
import { GenerosService } from './generos.service';
import { createServiceMock } from '../common/testing/mocks';

describe('GenerosController', () => {
  let controller: GenerosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GenerosController],
      providers: [{ provide: GenerosService, useValue: createServiceMock() }],
    }).compile();

    controller = module.get<GenerosController>(GenerosController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });
});
