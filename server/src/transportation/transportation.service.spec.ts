import { Test, TestingModule } from '@nestjs/testing';
import { TransportationService } from './transportation.service';
import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DB_CONNECTION_TOKEN } from '@/utils/constants';
import { CreateTransportationDto } from './dto/create-transportation.dto';
import { UpdateTransportationDto } from './dto/update-transportation.dto';
import {
  TransportationDto,
  TransportationFilterDto,
} from './dto/transportation.dto';

const createMockDatabase = () => ({
  insert: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),

  query: {
    transportation: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    shipment: {
      findFirst: jest.fn(),
    },
  },
});

describe('TransportationService', () => {
  let service: TransportationService;
  let mockDb: ReturnType<typeof createMockDatabase>;

  const mockTransportationData: TransportationDto = {
    id: 1,
    name: 'Test Transportation',
    gstNo: 'NDOSJNFDSI12',
    address: '123 Test Street',
    email: 'test@email.com',
    createdAt: '2025-01-01T00:00:00',
    updatedAt: '2025-01-01T00:00:00',
  };

  beforeEach(async () => {
    mockDb = createMockDatabase();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransportationService,
        {
          provide: DB_CONNECTION_TOKEN,
          useValue: mockDb,
        },
      ],
    }).compile();

    service = module.get<TransportationService>(TransportationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto: CreateTransportationDto = {
      name: 'Test Transportation',
      gstNo: 'NDOSJNFDSI12',
      address: '123 Test Street',
      email: 'test@email.com',
    };

    it('should create transportation', async () => {
      mockDb.insert.mockReturnValue({
        values: jest.fn().mockReturnValue({
          returning: jest.fn().mockResolvedValue([mockTransportationData]),
        }),
      });

      const result = await service.create(dto);

      expect(result).toEqual(mockTransportationData);
    });

    it('should throw InternalServerErrorException on db error', async () => {
      mockDb.insert.mockImplementation(() => {
        throw new Error('DB failed');
      });

      await expect(service.create(dto)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('findAll', () => {
    it('should return transportations', async () => {
      mockDb.query.transportation.findMany.mockResolvedValue([
        mockTransportationData,
      ]);

      const filters: TransportationFilterDto = { search: 'Test' };

      const result = await service.findAll(filters);

      expect(result).toEqual([mockTransportationData]);
    });

    it('should throw InternalServerErrorException on failure', async () => {
      mockDb.query.transportation.findMany.mockRejectedValue(new Error('fail'));

      await expect(service.findAll({ search: 'x' })).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('findOne', () => {
    it('should return transportation', async () => {
      mockDb.query.transportation.findFirst.mockResolvedValue(
        mockTransportationData,
      );

      const result = await service.findOne(1);

      expect(result).toEqual(mockTransportationData);
    });

    it('should throw NotFoundException if missing', async () => {
      mockDb.query.transportation.findFirst.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });

    it('should throw InternalServerErrorException on db failure', async () => {
      mockDb.query.transportation.findFirst.mockRejectedValue(
        new Error('db fail'),
      );

      await expect(service.findOne(1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('update', () => {
    const dto: UpdateTransportationDto = {
      name: 'Updated Name',
    };

    it('should update transportation', async () => {
      mockDb.query.transportation.findFirst.mockResolvedValue(
        mockTransportationData,
      );

      mockDb.update.mockReturnValue({
        set: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            returning: jest
              .fn()
              .mockResolvedValue([
                { ...mockTransportationData, name: 'Updated Name' },
              ]),
          }),
        }),
      });

      const result = await service.update(1, dto);

      expect(result.name).toBe('Updated Name');
    });

    it('should throw NotFoundException if not exists', async () => {
      mockDb.query.transportation.findFirst.mockResolvedValue(null);

      await expect(service.update(1, dto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete transportation', async () => {
      mockDb.query.transportation.findFirst.mockResolvedValue(
        mockTransportationData,
      );

      mockDb.query.shipment.findFirst.mockResolvedValue(null);

      mockDb.delete.mockReturnValue({
        where: jest.fn(),
      });

      await expect(service.remove(1)).resolves.toBeUndefined();
    });

    it('should throw BadRequestException if used in shipment', async () => {
      mockDb.query.transportation.findFirst.mockResolvedValue(
        mockTransportationData,
      );

      mockDb.query.shipment.findFirst.mockResolvedValue({ id: 100 });

      await expect(service.remove(1)).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if not exists', async () => {
      mockDb.query.transportation.findFirst.mockResolvedValue(null);

      await expect(service.remove(1)).rejects.toThrow(NotFoundException);
    });
  });
});
