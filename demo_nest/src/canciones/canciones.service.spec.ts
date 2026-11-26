import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CancionesService } from './canciones.service';
import { Cancion } from './entities/cancion.entity';
import { createQueryBuilderMock, createRepositoryMock } from '../common/testing/mocks';

describe('CancionesService', () => {
  let service: CancionesService;

  const repositoryMock = createRepositoryMock();
  const queryBuilderMock = createQueryBuilderMock();

  const dto = {
    idAlbum: 1,
    idGenero: 1,
    nombre: 'Hips Don’t Lie',
    duracion: '3:38',
    tags: 'pop',
    url: 'https://musica.com/hips',
  };
  const cancion = { id: 1, ...dto };

  beforeEach(async () => {
    jest.clearAllMocks();
    repositoryMock.createQueryBuilder.mockReturnValue(queryBuilderMock);

    const module: TestingModule = await Test.createTestingModule({
      providers: [CancionesService, { provide: getRepositoryToken(Cancion), useValue: repositoryMock }],
    }).compile();

    service = module.get<CancionesService>(CancionesService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear una canción nueva', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(cancion);

      const resultado = await service.create(dto);

      expect(resultado).toEqual(cancion);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({ idAlbum: 1, nombre: dto.nombre });
    });

    it('debe lanzar ConflictException si la canción ya existe en el álbum', async () => {
      repositoryMock.findOneBy.mockResolvedValue(cancion);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar las canciones paginadas', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[cancion], 25]);

      const resultado = await service.findAll({ page: 2, limit: 10 });

      expect(resultado).toEqual({ data: [cancion], total: 25, page: 2, limit: 10, totalPages: 3 });
      expect(queryBuilderMock.skip).toHaveBeenCalledWith(10);
      expect(queryBuilderMock.take).toHaveBeenCalledWith(10);
    });

    it('debe usar page 1 y limit 10 por defecto', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      const resultado = await service.findAll({});

      expect(resultado.page).toBe(1);
      expect(resultado.limit).toBe(10);
      expect(queryBuilderMock.skip).toHaveBeenCalledWith(0);
    });

    it('debe aplicar el filtro cuando hay texto de búsqueda', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[cancion], 1]);

      await service.findAll({ search: 'hips' });

      expect(queryBuilderMock.andWhere).toHaveBeenCalled();
    });

    it('debe omitir el filtro cuando la búsqueda está vacía', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findAll({ search: '   ' });

      expect(queryBuilderMock.andWhere).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('debe retornar una canción por su id', async () => {
      repositoryMock.findOne.mockResolvedValue(cancion);

      const resultado = await service.findOne(1);

      expect(resultado).toEqual(cancion);
    });

    it('debe lanzar NotFoundException si la canción no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar una canción', async () => {
      repositoryMock.findOne.mockResolvedValue({ ...cancion });
      repositoryMock.save.mockImplementation(datos => Promise.resolve(datos));

      const resultado = await service.update(1, { duracion: '4:00' });

      expect(resultado.duracion).toBe('4:00');
    });

    it('debe lanzar NotFoundException si la canción a actualizar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);

      await expect(service.update(99, { duracion: '4:00' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar una canción', async () => {
      repositoryMock.findOne.mockResolvedValue(cancion);
      repositoryMock.softRemove.mockResolvedValue(cancion);

      const resultado = await service.remove(1);

      expect(resultado).toEqual(cancion);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(cancion);
    });

    it('debe lanzar NotFoundException si la canción a eliminar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);

      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
