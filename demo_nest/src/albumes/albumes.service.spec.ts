import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AlbumesService } from './albumes.service';
import { Album } from './entities/album.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('AlbumesService', () => {
  let service: AlbumesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AlbumesService, { provide: getRepositoryToken(Album), useValue: createRepositoryMock() }],
    }).compile();

    service = module.get<AlbumesService>(AlbumesService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });
});
