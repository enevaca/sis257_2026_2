import { Test, TestingModule } from '@nestjs/testing';
import { ArtistasController } from './artistas.controller';
import { ArtistasService } from './artistas.service';
import { createServiceMock } from '../common/testing/mocks';

describe('ArtistasController', () => {
  let controller: ArtistasController;

  const artista = { id: 1, nombre: 'Shakira', nacionalidad: 'Colombiana', fotografia: 'foto.jpg' };

  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ArtistasController],
      providers: [{ provide: ArtistasService, useValue: serviceMock }],
    }).compile();

    controller = module.get<ArtistasController>(ArtistasController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un artista', async () => {
    const dto = { nombre: 'Shakira', nacionalidad: 'Colombiana', fotografia: 'foto.jpg' };
    serviceMock.create.mockResolvedValue(artista);

    const resultado = await controller.create(dto);

    expect(resultado).toEqual(artista);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los artistas', async () => {
    serviceMock.findAll.mockResolvedValue([artista]);

    const resultado = await controller.findAll();

    expect(resultado).toEqual([artista]);
  });

  it('debe obtener un artista convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(artista);

    const resultado = await controller.findOne('1');

    expect(resultado).toEqual(artista);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un artista', async () => {
    const dto = { nombre: 'Shakira Mebarak' };
    serviceMock.update.mockResolvedValue({ ...artista, ...dto });

    const resultado = await controller.update('1', dto);

    expect(resultado.nombre).toBe('Shakira Mebarak');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un artista', async () => {
    serviceMock.remove.mockResolvedValue(artista);

    const resultado = await controller.remove('1');

    expect(resultado).toEqual(artista);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
