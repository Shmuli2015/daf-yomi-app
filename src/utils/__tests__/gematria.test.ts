import { parseDafInput } from '../gematria';

describe('parseDafInput', () => {
  it.each([
    ['2', 2],
    ['  15 ', 15],
    ['176', 176],
  ])('parses the number %p', (input, expected) => {
    expect(parseDafInput(input)).toBe(expected);
  });

  it.each([
    ['ב', 2],
    ['ט"ו', 15],
    ['טז', 16],
    ['י"א', 11],
    ['קי"ח', 118],
    ['קע״ו', 176],
    ["כ'", 20],
    ['ך', 20],
  ])('parses the hebrew letters %p', (input, expected) => {
    expect(parseDafInput(input)).toBe(expected);
  });

  it.each(['', '   ', '0', '-3', 'abc', 'א1ב', '""'])('returns null for %p', (input) => {
    expect(parseDafInput(input)).toBeNull();
  });
});
