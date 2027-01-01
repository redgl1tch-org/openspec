import { NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { <%= mapper %> } from './<%= moduleName %>.failure';

describe('<%= mapper %>', () => {
  it('maps not-found to NotFoundException', () => {
    expect(<%= mapper %>({ code: 'not-found' })).toBeInstanceOf(NotFoundException);
  });

  it('maps unexpected to InternalServerErrorException', () => {
    expect(<%= mapper %>({ code: 'unexpected' })).toBeInstanceOf(InternalServerErrorException);
  });
});
