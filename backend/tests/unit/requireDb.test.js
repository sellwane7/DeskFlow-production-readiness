const mongoose = require('mongoose');
const requireDb = require('../../middleware/requireDb');
const { validateEnv } = require('../../config/env');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('requireDb', () => {
  const original = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = original;
    mongoose.connection.readyState = 0; // restore the 'disconnected' default
  });

  it('503 when MongoDB is not connected', () => {
    process.env.NODE_ENV = 'production';
    mongoose.connection.readyState = 0;
    const res = mockRes();
    const next = jest.fn();
    requireDb({}, res, next);
    expect(res.status).toHaveBeenCalledWith(503);
    expect(next).not.toHaveBeenCalled();
  });

  it('continues when MongoDB is connected', () => {
    process.env.NODE_ENV = 'production';
    mongoose.connection.readyState = 1;
    const next = jest.fn();
    requireDb({}, mockRes(), next);
    expect(next).toHaveBeenCalled();
  });
});

describe('validateEnv', () => {
  it('throws naming the missing variables', () => {
    expect(() => validateEnv({})).toThrow(/MONGO_URI, JWT_SECRET/);
  });
  it('rejects a short JWT_SECRET in production', () => {
    expect(() => validateEnv({ NODE_ENV: 'production', MONGO_URI: 'x', JWT_SECRET: 'short' })).toThrow(/too short/);
  });
  it('passes with a valid config', () => {
    expect(() => validateEnv({ NODE_ENV: 'production', MONGO_URI: 'x', JWT_SECRET: 'a'.repeat(32) })).not.toThrow();
  });
});
