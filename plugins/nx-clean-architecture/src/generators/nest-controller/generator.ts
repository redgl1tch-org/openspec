import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { addModuleController, ensureModuleImport, resolveUseCase } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { camel, classify } from '../../lib/names.js';
import type { NestControllerGeneratorSchema } from './schema.js';

export default async function nestControllerGenerator(tree: Tree, schema: NestControllerGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const failure = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.ts`);
  if (!tree.exists(failure)) {
    throw new Error(`${failure} is missing. Run nest-errors.`);
  }
  const useCase = resolveUseCase(tree, schema.service, schema.module, schema.useCase);
  const dir = joinPathFragments(root, 'infrastructure/http', schema.name);
  const controllerPath = joinPathFragments(dir, `${schema.name}.controller.ts`);
  const dtoPath = joinPathFragments(dir, `${schema.name}.dto.ts`);
  assertFileDoesNotExist(tree, controllerPath);
  assertFileDoesNotExist(tree, dtoPath);
  const controller = `${classify(schema.name)}Controller`;
  const request = `${classify(schema.name)}RequestDto`;
  const response = `${classify(schema.name)}ResponseDto`;
  const mapper = `map${classify(schema.module)}Failure`;
  tree.write(
    dtoPath,
    `import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ${request} {
  @ApiProperty()
  @IsString()
  name!: string;
}

export class ${response} {
  @ApiProperty()
  id!: string;
}
`
  );
  tree.write(
    controllerPath,
    `import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ${useCase.className} } from '${useCase.importPath}';
import { ${mapper} } from '../${schema.module}.failure';
import { ${request}, ${response} } from './${schema.name}.dto';

@ApiTags('${schema.module}')
@Controller('${schema.module}')
export class ${controller} {
  constructor(private readonly ${camel(schema.useCase)}: ${useCase.className}) {}

  @Post()
  async handle(@Body() body: ${request}): Promise<${response}> {
    const result = await this.${camel(schema.useCase)}.exec({ name: body.name });
    if (!result.ok) {
      throw ${mapper}(result.error);
    }
    return { id: result.value.id };
  }
}
`
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${controller} } from './infrastructure/http/${schema.name}/${schema.name}.controller';`
  );
  addModuleController(tree, schema.service, schema.module, controller);
  await formatFiles(tree);
}
