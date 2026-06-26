import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationService } from './organization.service';
import { Organization } from './entities/organization.entity';

describe('OrganizationService', () => {
  let service: OrganizationService;
  let repository: Repository<Organization>;

  const mockOrganization = {
    id: 'uuid-1',
    name: 'Test Org',
    type: 'NGO',
    description: 'Test Description',
    active: true,
    createdAt: new Date(),
  } as Organization;

  const mockRepository = {
    create: jest.fn().mockImplementation((dto) => ({
      ...dto,
      id: 'uuid-1',
      createdAt: new Date(),
    })),
    save: jest.fn().mockResolvedValue(mockOrganization),
    find: jest.fn().mockResolvedValue([mockOrganization]),
    findOne: jest.fn().mockResolvedValue(mockOrganization),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationService,
        {
          provide: getRepositoryToken(Organization),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<OrganizationService>(OrganizationService);
    repository = module.get<Repository<Organization>>(
      getRepositoryToken(Organization),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should successfully create an organization', async () => {
      const dto = {
        name: 'Test Org',
        type: 'NGO',
        description: 'Test Description',
      };
      const result = await service.create(dto);

      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(repository.save).toHaveBeenCalled();
      expect(result).toEqual(mockOrganization);
    });
  });

  describe('findAll', () => {
    it('should return an array of organizations', async () => {
      const result = await service.findAll();
      expect(result).toEqual([mockOrganization]);
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single organization', async () => {
      const result = await service.findOne('uuid-1');
      expect(result).toEqual(mockOrganization);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-1' },
      });
    });
  });

  describe('update', () => {
    it('should successfully update an organization', async () => {
      const updateDto = { name: 'Updated Org' };
      const result = await service.update('uuid-1', updateDto);

      expect(repository.update).toHaveBeenCalledWith('uuid-1', updateDto);
      expect(result).toEqual(mockOrganization);
    });

    it('should throw NotFoundException if organization does not exist', async () => {
      jest.spyOn(repository, 'update').mockResolvedValueOnce({ affected: 0 });
      await expect(service.update('non-existent', {})).rejects.toThrow(
        'Organization with ID non-existent not found',
      );
    });
  });

  describe('remove', () => {
    it('should successfully remove an organization', async () => {
      await service.remove('uuid-1');
      expect(repository.delete).toHaveBeenCalledWith('uuid-1');
    });
  });
});
