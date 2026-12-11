import { createPostDraft, InvalidPostError } from './post';

describe('createPostDraft', () => {
  it('trims both fields and preserves text inside the values', () => {
    expect(
      createPostDraft({
        name: '  A title  ',
        description: '\nLine 1\nLine 2\t',
      }),
    ).toEqual({
      name: 'A title',
      description: 'Line 1\nLine 2',
    });
  });

  it('accepts 150 Unicode code points after trimming', () => {
    const name = '🚀'.repeat(150);
    expect(
      createPostDraft({ name: ` ${name} `, description: 'text' }).name,
    ).toBe(name);
  });

  it.each([
    { name: '🚀'.repeat(151), description: 'text' },
    { name: '', description: 'text' },
    { name: ' \n ', description: 'text' },
    { name: 'title', description: '\t' },
    { name: 'title', description: undefined },
    { name: 23, description: 'text' },
    { name: 'title', description: 'invalid\u0000text' },
    { name: 'title', description: '\uD800' },
  ])('rejects invalid post text', (input) => {
    expect(() => createPostDraft(input)).toThrow(InvalidPostError);
  });
});
