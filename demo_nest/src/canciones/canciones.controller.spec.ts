import { Test, TestingModule } from '@nestjs/testing';
import { CancionesController } from './canciones.controller';
import { CancionesService } from './canciones.service';
import { createServiceMock } from '../common/testing/mocks';

describe('CancionesController', () => {
  let controller: CancionesController;

  const serviceMock = createServiceMock();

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

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CancionesController],
      providers: [{ provide: CancionesService, useValue: serviceMock }],
    }).compile();

    controller = module.get<CancionesController>(CancionesController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear una canción', async () => {
    serviceMock.create.mockResolvedValue(cancion);

    const resultado = await controller.create(dto);

    expect(resultado).toEqual(cancion);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar las canciones pasando los parámetros de paginación', async () => {
    const query = { page: 1, limit: 10, search: 'hips' };
    const paginado = { data: [cancion], total: 1, page: 1, limit: 10, totalPages: 1 };
    serviceMock.findAll.mockResolvedValue(paginado);

    const resultado = await controller.findAll(query);

    expect(resultado).toEqual(paginado);
    expect(serviceMock.findAll).toHaveBeenCalledWith(query);
  });

  it('debe obtener una canción convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(cancion);

    const resultado = await controller.findOne('1');

    expect(resultado).toEqual(cancion);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar una canción', async () => {
    const cambios = { duracion: '4:00' };
    serviceMock.update.mockResolvedValue({ ...cancion, ...cambios });

    const resultado = await controller.update('1', cambios);

    expect(resultado.duracion).toBe('4:00');
    expect(serviceMock.update).toHaveBeenCalledWith(1, cambios);
  });

  it('debe eliminar una canción', async () => {
    serviceMock.remove.mockResolvedValue(cancion);

    const resultado = await controller.remove('1');

    expect(resultado).toEqual(cancion);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
