import { Test, TestingModule } from '@nestjs/testing';
import { CryptoController } from './crypto.controller';
import { CryptoService } from './crypto.service';

describe('CryptoController', () => {
  let controller: CryptoController;
  let cryptoService: CryptoService;

  const mockCryptoService = {
    encryptData: jest.fn(),
    decryptData: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CryptoController],
      providers: [
        {
          provide: CryptoService,
          useValue: mockCryptoService,
        },
      ],
    }).compile();

    controller = module.get<CryptoController>(CryptoController);
    cryptoService = module.get<CryptoService>(CryptoService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /get-encrypt-data', () => {
    it('should return successful response with data1 and data2', () => {
      const mockResult = {
        data1: 'encrypted-key-base64',
        data2: 'iv:encrypted-payload',
      };
      mockCryptoService.encryptData.mockReturnValue(mockResult);

      const response = controller.encrypt({ payload: 'test message' });

      expect(response.successful).toBe(true);
      expect(response.error_code).toBeNull();
      expect(response.data).toEqual(mockResult);
      expect(mockCryptoService.encryptData).toHaveBeenCalledWith('test message');
    });

    it('should return error response when service throws', () => {
      mockCryptoService.encryptData.mockImplementation(() => {
        throw new Error('Something went wrong');
      });

      const response = controller.encrypt({ payload: 'bad' });

      expect(response.successful).toBe(false);
      expect(response.error_code).toBe('Something went wrong');
      expect(response.data).toBeNull();
    });
  });

  describe('POST /get-decrypt-data', () => {
    it('should return successful decrypted payload', () => {
      mockCryptoService.decryptData.mockReturnValue({ payload: 'decrypted text' });

      const response = controller.decrypt({
        data1: 'some-data1',
        data2: 'some-data2',
      });

      expect(response.successful).toBe(true);
      expect(response.data?.payload).toBe('decrypted text');
      expect(mockCryptoService.decryptData).toHaveBeenCalledWith('some-data1', 'some-data2');
    });

    it('should fail when data1 or data2 missing (handled in controller)', () => {
      const response = controller.decrypt({ data1: '', data2: 'x' });
      expect(response.successful).toBe(false);
      expect(response.error_code).toBe('DATA1_AND_DATA2_REQUIRED');
    });

    it('should return error response on decryption failure', () => {
      mockCryptoService.decryptData.mockImplementation(() => {
        throw new Error('Decryption error');
      });

      const response = controller.decrypt({ data1: 'bad1', data2: 'bad2' });

      expect(response.successful).toBe(false);
      expect(response.error_code).toBe('Decryption error');
      expect(response.data).toBeNull();
    });
  });
});
