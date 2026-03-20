const mockOn = jest.fn();
const mockTrigger = jest.fn();

jest.mock('../externals/jquery.js', () => {
  return jest.fn(() => ({
    on: mockOn,
    trigger: mockTrigger,
  }));
});

const mockSuperlogin = {
  configure: jest.fn(),
  login: jest.fn(),
  logout: jest.fn(),
  getSession: jest.fn(),
};

jest.mock('superlogin-client', () => mockSuperlogin);

const mockDatabaseService = {
  saveObject: jest.fn(),
  getObject: jest.fn(),
  getSingleObject: jest.fn(),
  removeObject: jest.fn(),
  initForUser: jest.fn(),
  closeCurrentDatabase: jest.fn(),
  getCurrentUsedDatabase: jest.fn(),
};

jest.mock('./data/databaseService', () => ({
  databaseService: mockDatabaseService,
}));

const mockEncryptionService = {
  getUserPasswordHash: jest.fn((value) => `hash:${value}`),
};

jest.mock('./data/encryptionService', () => ({
  encryptionService: mockEncryptionService,
}));

const memoryStore = {};
const mockLocalStorageService = {
  getJSON: jest.fn((key) => memoryStore[key]),
  saveJSON: jest.fn((key, value) => {
    memoryStore[key] = value;
  }),
  setLastActiveUser: jest.fn(),
  setAutologinUser: jest.fn(),
  saveUserPassword: jest.fn(),
  isDatabaseSynced: jest.fn(() => false),
  getUserSettings: jest.fn(() => ({ password: 'hash:pass123' })),
  getSavedOnlineUsers: jest.fn(() => []),
  getSavedLocalUsers: jest.fn(() => []),
  isSavedLocalUser: jest.fn(() => false),
};

jest.mock('./data/localStorageService', () => ({
  localStorageService: mockLocalStorageService,
}));

const mockArasaacService = {
  query: jest.fn(),
};

jest.mock('./pictograms/arasaacService', () => ({
  arasaacService: mockArasaacService,
}));

jest.mock('../model/UserProfile', () => ({
  UserProfile: class UserProfile {
    constructor(data) {
      Object.assign(this, data);
    }
  },
}));

jest.mock('../model/SuggestedWord', () => ({
  SuggestedWord: class SuggestedWord {
    constructor(data) {
      Object.assign(this, data);
    }
  },
}));

jest.mock('../router', () => ({
  Router: {
    toMain: jest.fn(),
    toLogin: jest.fn(),
  },
}));

const mockClearTooltip = jest.fn();
jest.mock('../vue/mainVue.js', () => ({
  MainVue: {
    clearTooltip: mockClearTooltip,
  },
}));

jest.mock('../util/util.js', () => ({
  util: {
    sleep: jest.fn(() => Promise.resolve()),
    getRandom: jest.fn(() => 1),
  },
}));

jest.mock('../util/constants', () => ({
  constants: {
    IS_ENVIRONMENT_PROD: false,
    FORCE_CONNECT_DB: false,
    EVENT_USER_CHANGING: 'EVENT_USER_CHANGING',
    EVENT_DB_CONNECTION_LOST: 'EVENT_DB_CONNECTION_LOST',
    EVENT_DB_DATAMODEL_UPDATE: 'EVENT_DB_DATAMODEL_UPDATE',
    USERNAME_REGEX: /^[a-z0-9_]+$/,
    VALIDATION_ERROR_REGEX: 'VALIDATION_ERROR_REGEX',
    VALIDATION_ERROR_EXISTING: 'VALIDATION_ERROR_EXISTING',
    VALIDATION_VALID: 'VALIDATION_VALID',
    VALIDATION_ERROR_FAILED: 'VALIDATION_ERROR_FAILED',
    LOCAL_DEMO_USERNAME: 'local_demo',
  },
}));

const { caregiverDataService } = require('./data/caregiverDataService');
const { loginService } = require('./loginService');
const { UserProfile } = require('../model/UserProfile');
const { SuggestedWord } = require('../model/SuggestedWord');

describe('caregiver combined test cases', () => {
  // Suite description:
  // Validates caregiver acceptance scenarios at service level for registration,
  // authentication, session termination, suggestion search, and student linking.
  beforeEach(() => {
    global.log = {
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
    };

    jest.clearAllMocks();
    Object.keys(memoryStore).forEach((k) => delete memoryStore[k]);

    mockDatabaseService.saveObject.mockResolvedValue(undefined);
    mockDatabaseService.getObject.mockResolvedValue([]);
    mockDatabaseService.getSingleObject.mockResolvedValue(null);
    mockDatabaseService.removeObject.mockResolvedValue(undefined);
    mockDatabaseService.initForUser.mockResolvedValue(undefined);

    mockSuperlogin.login.mockResolvedValue({ userDBs: { aac: 'caregiver-db' } });
    mockArasaacService.query.mockResolvedValue([]);
  });

  test('TC-01: saves caregiver profile with normalized username', async () => {
    // Description: verifies caregiver registration data is normalized before persistence.
    // Arrange
    const profile = { id: 'care-1', username: ' TestUser ', role: 'caregiver' };

    // Act
    await caregiverDataService.saveUserProfile(profile);

    // Assert
    expect(profile.username).toBe('testuser');
    expect(mockDatabaseService.saveObject).toHaveBeenCalledWith(UserProfile, profile);
    expect(mockLocalStorageService.saveJSON).toHaveBeenCalled();
  });

  test('TC-02: signs in caregiver using valid credentials', async () => {
    // Description: verifies caregiver authentication succeeds when username/password are valid.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'care-2', username: 'caregiver1', role: 'caregiver', passwordHash: 'hash:pass123', lastModified: 10 },
    ]);

    // Act
    const result = await caregiverDataService.verifyCaregiverCredentials('caregiver1', 'pass123');

    // Assert
    expect(result).toBeInstanceOf(UserProfile);
    expect(result.id).toBe('care-2');
  });

  test('TC-03: caregiver session termination logs out and clears active session resources', async () => {
    // Description: verifies sign-out clears caregiver session state and closes active resources.
    // Arrange + Act
    await loginService.loginHashedPassword('caregiver1', 'hash:pass123', true);
    loginService.logout();

    // Assert
    expect(mockDatabaseService.closeCurrentDatabase).toHaveBeenCalled();
    expect(mockClearTooltip).toHaveBeenCalled();
    expect(mockSuperlogin.logout).toHaveBeenCalledWith('caregiver1');
    expect(mockTrigger).toHaveBeenCalled();
    expect(loginService.getLoggedInUsername()).toBeUndefined();
  });

  test('TC-04: returns local + API results for suggestion search', async () => {
    // Description: verifies suggestion search combines local caregiver words with API results.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'w-local', label: 'water', description: 'drink', tags: [] },
    ]);
    mockArasaacService.query.mockResolvedValue([
      { url: 'https://api.arasaac.org/api/pictograms/123?download=false' },
    ]);

    // Act
    const results = await caregiverDataService.searchSuggestedWords('water');

    // Assert
    expect(results.some((w) => w.id === 'w-local')).toBe(true);
    expect(results.some((w) => (w.id || '').startsWith('api_arasaac_'))).toBe(true);
  });

  test('TC-05: links student to caregiver by PIN', async () => {
    // Description: verifies student linking by PIN updates caregiver and student records.
    // Arrange
    const caregiver = { id: 'care-5', role: 'caregiver', studentIds: [], lastModified: 1 };
    const student = { id: 'stu-5', role: 'student', pin: '1234', caregiverId: null, lastModified: 1 };

    mockDatabaseService.getSingleObject.mockImplementation(async (_type, id) => {
      if (id === 'care-5') return caregiver;
      if (id === 'stu-5') return student;
      return null;
    });
    mockDatabaseService.getObject.mockResolvedValue([student]);

    // Act
    const linkedStudent = await caregiverDataService.addStudentToCaregiverByPin('care-5', '1234');

    // Assert
    expect(linkedStudent.id).toBe('stu-5');
    expect(mockDatabaseService.saveObject).toHaveBeenCalledWith(UserProfile, expect.objectContaining({ id: 'care-5' }));
    expect(mockDatabaseService.saveObject).toHaveBeenCalledWith(UserProfile, expect.objectContaining({ id: 'stu-5', caregiverId: 'care-5' }));
  });

  test('FC-01: rejects caregiver sign-in when password is invalid', async () => {
    // Description: verifies authentication fails for incorrect credentials.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'care-f1', username: 'caregiver1', role: 'caregiver', passwordHash: 'hash:correct', lastModified: 10 },
    ]);

    // Act
    const result = await caregiverDataService.verifyCaregiverCredentials('caregiver1', 'wrong');

    // Assert
    expect(result).toBeNull();
  });

  test('FC-02: student linking fails when PIN is not found', async () => {
    // Description: verifies linking throws when no student matches the provided PIN.
    // Arrange
    const caregiver = { id: 'care-f2', role: 'caregiver', studentIds: [], lastModified: 1 };
    mockDatabaseService.getSingleObject.mockImplementation(async (_type, id) => {
      if (id === 'care-f2') return caregiver;
      return null;
    });
    mockDatabaseService.getObject.mockResolvedValue([]);

    // Act + Assert
    await expect(caregiverDataService.addStudentToCaregiverByPin('care-f2', '9999')).rejects.toThrow('Student not found');
  });

  test('TC-06: retrieves caregiver profile by normalized username', async () => {
    // Description: verifies getCaregiverByUsername returns a matching caregiver regardless of input case.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'care-6', username: 'alice', role: 'caregiver', passwordHash: 'hash:pw', lastModified: 10 },
    ]);

    // Act
    const result = await caregiverDataService.getCaregiverByUsername('Alice');

    // Assert
    expect(result).toBeInstanceOf(UserProfile);
    expect(result.id).toBe('care-6');
  });

  test('TC-07: retrieves a user profile by ID', async () => {
    // Description: verifies getUserProfile returns the correct profile for a given ID.
    // Arrange
    mockDatabaseService.getSingleObject.mockResolvedValue({ id: 'stu-7', role: 'student' });

    // Act
    const result = await caregiverDataService.getUserProfile('stu-7');

    // Assert
    expect(result).toBeInstanceOf(UserProfile);
    expect(result.id).toBe('stu-7');
  });

  test('TC-08: getAllCaregivers returns only caregiver-role profiles', async () => {
    // Description: verifies getAllCaregivers filters out non-caregiver profiles.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'care-8a', role: 'caregiver' },
      { id: 'stu-8b', role: 'student' },
    ]);

    // Act
    const result = await caregiverDataService.getAllCaregivers();

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('care-8a');
  });

  test('TC-09: getCaregiverStudents returns all linked student profiles', async () => {
    // Description: verifies students in the caregiver studentIds list are returned.
    // Arrange
    mockDatabaseService.getSingleObject.mockResolvedValue({
      id: 'care-9', role: 'caregiver', studentIds: ['stu-9a', 'stu-9b'],
    });
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'stu-9a', role: 'student' },
      { id: 'stu-9b', role: 'student' },
      { id: 'care-9', role: 'caregiver', studentIds: ['stu-9a', 'stu-9b'] },
    ]);

    // Act
    const result = await caregiverDataService.getCaregiverStudents('care-9');

    // Assert
    expect(result).toHaveLength(2);
    expect(result.map((s) => s.id)).toContain('stu-9a');
    expect(result.map((s) => s.id)).toContain('stu-9b');
  });

  test('TC-10: saveSuggestedWord persists word locally and to database', async () => {
    // Description: verifies saveSuggestedWord calls database and local storage.
    // Arrange
    const word = { id: 'word-10', label: 'ball', description: 'toy', tags: ['play'] };

    // Act
    await caregiverDataService.saveSuggestedWord(word);

    // Assert
    expect(mockDatabaseService.saveObject).toHaveBeenCalledWith(SuggestedWord, word);
    expect(mockLocalStorageService.saveJSON).toHaveBeenCalled();
  });

  test('TC-11: getAllSuggestedWords merges database and local words', async () => {
    // Description: verifies getAllSuggestedWords combines DB and local store results.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'w-db11', label: 'apple', description: 'fruit', tags: [] },
    ]);

    // Act
    const result = await caregiverDataService.getAllSuggestedWords();

    // Assert
    expect(result.some((w) => w.id === 'w-db11')).toBe(true);
  });

  test('TC-12: deleteUserProfile delegates to databaseService.removeObject', async () => {
    // Description: verifies deleteUserProfile calls removeObject with the given ID.
    // Act
    await caregiverDataService.deleteUserProfile('care-12');

    // Assert
    expect(mockDatabaseService.removeObject).toHaveBeenCalledWith('care-12');
  });

  test('TC-13: deleteSuggestedWord removes word from local store and database', async () => {
    // Description: verifies deleteSuggestedWord clears local entry and calls removeObject.
    // Act
    await caregiverDataService.deleteSuggestedWord('word-13');

    // Assert
    expect(mockDatabaseService.removeObject).toHaveBeenCalledWith('word-13');
  });

  test('TC-14: updateCaregiverStudents updates caregiver student ID list', async () => {
    // Description: verifies updateCaregiverStudents saves the new student ID array on the caregiver.
    // Arrange
    const caregiver = { id: 'care-14', role: 'caregiver', studentIds: [], lastModified: 1 };
    mockDatabaseService.getSingleObject.mockResolvedValue(caregiver);

    // Act
    await caregiverDataService.updateCaregiverStudents('care-14', ['stu-a', 'stu-b']);

    // Assert
    expect(mockDatabaseService.saveObject).toHaveBeenCalledWith(
      UserProfile,
      expect.objectContaining({ id: 'care-14', studentIds: ['stu-a', 'stu-b'] }),
    );
  });

  test('TC-15: getStudentByPin retrieves the student matching the given PIN', async () => {
    // Description: verifies getStudentByPin returns the correct student profile.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([
      { id: 'stu-15', role: 'student', pin: '5678' },
    ]);

    // Act
    const result = await caregiverDataService.getStudentByPin('5678');

    // Assert
    expect(result).toBeInstanceOf(UserProfile);
    expect(result.id).toBe('stu-15');
  });

  test('TC-16: removeStudentFromCaregiver unlinks student from caregiver', async () => {
    // Description: verifies student ID is removed from caregiver and caregiverId cleared on student.
    // Arrange
    const caregiver = { id: 'care-16', role: 'caregiver', studentIds: ['stu-16'], lastModified: 1 };
    const student = { id: 'stu-16', role: 'student', caregiverId: 'care-16', lastModified: 1 };
    mockDatabaseService.getSingleObject.mockImplementation(async (_type, id) => {
      if (id === 'care-16') return caregiver;
      if (id === 'stu-16') return student;
      return null;
    });

    // Act
    await caregiverDataService.removeStudentFromCaregiver('care-16', 'stu-16');

    // Assert
    expect(mockDatabaseService.saveObject).toHaveBeenCalledWith(
      UserProfile,
      expect.objectContaining({ id: 'care-16', studentIds: [] }),
    );
    expect(mockDatabaseService.saveObject).toHaveBeenCalledWith(
      UserProfile,
      expect.objectContaining({ id: 'stu-16', caregiverId: null }),
    );
  });

  test('TC-17: loginPlainPassword hashes password before authenticating', async () => {
    // Description: verifies loginPlainPassword applies the hash function then delegates to superlogin.
    // Act
    await loginService.loginPlainPassword('caregiver1', 'pass123', false);

    // Assert
    expect(mockEncryptionService.getUserPasswordHash).toHaveBeenCalledWith('pass123');
    expect(mockSuperlogin.login).toHaveBeenCalled();
    loginService.logout();
  });

  test('TC-18: getLoggedInUserDatabase returns the remote database URL after login', async () => {
    // Description: verifies getLoggedInUserDatabase reflects the session info from superlogin.
    // Arrange + Act
    await loginService.loginHashedPassword('caregiver1', 'hash:pass123', false);
    const db = loginService.getLoggedInUserDatabase();

    // Assert
    expect(db).toBe('caregiver-db');
    loginService.logout();
  });

  test('TC-19: validateUsername rejects username with invalid characters', async () => {
    // Description: verifies validateUsername returns VALIDATION_ERROR_REGEX for usernames failing the regex.
    // Act
    const result = await loginService.validateUsername('INVALID USER!');

    // Assert
    expect(result).toBe('VALIDATION_ERROR_REGEX');
  });

  test('TC-20: validateUsername rejects the reserved local_demo username', async () => {
    // Description: verifies validateUsername returns VALIDATION_ERROR_EXISTING for the demo username.
    // Act
    const result = await loginService.validateUsername('local_demo');

    // Assert
    expect(result).toBe('VALIDATION_ERROR_EXISTING');
  });

  test('FC-03: getCaregiverByUsername returns null for non-existent username', async () => {
    // Description: verifies a missing caregiver username resolves to null.
    // Arrange
    mockDatabaseService.getObject.mockResolvedValue([]);

    // Act
    const result = await caregiverDataService.getCaregiverByUsername('nobody');

    // Assert
    expect(result).toBeNull();
  });

  test('FC-04: getUserProfile returns null when profile ID does not exist', async () => {
    // Description: verifies getUserProfile resolves to null for an unknown ID.
    // Arrange
    mockDatabaseService.getSingleObject.mockResolvedValue(null);

    // Act
    const result = await caregiverDataService.getUserProfile('nonexistent');

    // Assert
    expect(result).toBeNull();
  });

  test('FC-05: updateCaregiverStudents throws when caregiver ID is invalid', async () => {
    // Description: verifies updateCaregiverStudents rejects when the caregiver cannot be found.
    // Arrange
    mockDatabaseService.getSingleObject.mockResolvedValue(null);

    // Act + Assert
    await expect(caregiverDataService.updateCaregiverStudents('bad-id', [])).rejects.toThrow('Caregiver not found');
  });

  test('FC-06: removeStudentFromCaregiver throws when caregiver ID is invalid', async () => {
    // Description: verifies removeStudentFromCaregiver rejects when the caregiver cannot be found.
    // Arrange
    mockDatabaseService.getSingleObject.mockResolvedValue(null);

    // Act + Assert
    await expect(caregiverDataService.removeStudentFromCaregiver('bad-id', 'stu-x')).rejects.toThrow('Caregiver not found');
  });

  test('FC-07: saveUserProfile falls back to local storage on database failure for caregiver', async () => {
    // Description: verifies a DB error for a caregiver profile is silently recovered via local fallback.
    // Arrange
    mockDatabaseService.saveObject.mockRejectedValue(new Error('DB error'));
    const profile = { id: 'care-fc7', username: 'failuser', role: 'caregiver' };

    // Act + Assert
    await expect(caregiverDataService.saveUserProfile(profile)).resolves.toBeUndefined();
    expect(mockLocalStorageService.saveJSON).toHaveBeenCalled();
  });

  test('FC-08: saveUserProfile propagates database error for student role', async () => {
    // Description: verifies a DB error for a student profile is not swallowed.
    // Arrange
    mockDatabaseService.saveObject.mockRejectedValue(new Error('DB error'));
    const profile = { id: 'stu-fc8', role: 'student' };

    // Act + Assert
    await expect(caregiverDataService.saveUserProfile(profile)).rejects.toThrow('DB error');
  });
});
