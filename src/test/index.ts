import { expect } from 'chai';
import { setup } from '../setup';
import 'reflect-metadata';

before(async () => {
  await setup();
});

describe('Hello World Test', () => {
  it('should return true if the strings are equal', () => {
    const str1 = 'hello world';
    const str2 = 'hello world';
    expect(str1).to.equal(str2);
  });
});
