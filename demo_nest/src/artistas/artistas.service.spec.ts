import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ArtistasService } from './artistas.service';
import { Artista } from './entities/artista.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('ArtistasService', () => {
  let service: ArtistasService;

  const artista = { id: 1, nombre: 'Shakira', nacionalidad: 'Colombiana', fotografia: 'foto.jpg' };

  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [ArtistasService, { provide: getRepositoryToken(Artista), useValue: repositoryMock }],
    }).compile();

    service = module.get<ArtistasService>(ArtistasService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear un artista nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(artista);

      const resultado = await service.create({
        nombre: 'Shakira',
        nacionalidad: 'Colombiana',
        fotografia: 'foto.jpg',
      });

      expect(resultado).toEqual(artista);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si el artista ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(artista);

      await expect(
        service.create({ nombre: 'Shakira', nacionalidad: 'Colombiana', fotografia: 'foto.jpg' }),
      ).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de artistas', async () => {
      repositoryMock.find.mockResolvedValue([artista]);

      const resultado = await service.findAll();

      expect(resultado).toEqual([artista]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un artista por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(artista);

      const resultado = await service.findOne(1);

      expect(resultado).toEqual(artista);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('debe lanzar NotFoundException si el artista no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un artista', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...artista });
      repositoryMock.save.mockImplementation(datos => Promise.resolve(datos));

      const resultado = await service.update(1, { nombre: 'Shakira Mebarak' });

      expect(resultado.nombre).toBe('Shakira Mebarak');
    });

    it('debe lanzar NotFoundException si el artista a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.update(99, { nombre: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un artista', async () => {
      repositoryMock.findOneBy.mockResolvedValue(artista);
      repositoryMock.softRemove.mockResolvedValue(artista);

      const resultado = await service.remove(1);

      expect(resultado).toEqual(artista);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(artista);
    });

    it('debe lanzar NotFoundException si el artista a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
