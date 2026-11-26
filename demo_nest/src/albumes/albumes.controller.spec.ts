import { Test, TestingModule } from '@nestjs/testing';
import { AlbumesController } from './albumes.controller';
import { AlbumesService } from './albumes.service';
import { createServiceMock } from '../common/testing/mocks';

describe('AlbumesController', () => {
  let controller: AlbumesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AlbumesController],
      providers: [{ provide: AlbumesService, useValue: createServiceMock() }],
    }).compile();

    controller = module.get<AlbumesController>(AlbumesController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });
});
