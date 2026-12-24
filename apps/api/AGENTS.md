# Reservo API — regras de implementação

Aplique também as [regras da raiz](../../AGENTS.md) para contratos e workspaces. Use `src/routes/v1/professional.ts` e `src/modules/professional/list-professionals/` para acompanhar uma operação desde a rota até o banco.

## Criar um caso de uso

Use um diretório por operação em `src/modules/<domínio>/<operação>/`. O domínio fica no singular. Use verbo e recurso em inglês, como `get-professional`, `list-professionals` e `update-professional`. Preserve o vocabulário local, inclusive `remove-service` e `delete-professional`.

Execute o gerador na raiz do monorepo. O exemplo abaixo cria a operação fictícia de arquivar um profissional.

```sh
pnpm --filter @reservo/api generate professional/archive-professional
```

Substitua o argumento pelo caso real. `scripts/generate-module.ts` aceita até dois níveis. Confira antes se o módulo e os arquivos correspondentes em `packages/{schemas,types}` já existem. O script recusa um diretório de módulo existente, mas pode sobrescrever contratos avulsos.

O gerador cria os arquivos abaixo, os dois contratos e seus reexports. Complete os schemas vazios, ajuste o `GetParams` inicial de `body` ao método HTTP, implemente o serviço e acrescente a rota e a requisição Bruno manualmente.

| Arquivo em `<operação>/`           | Responsabilidade                                                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<operação>.interface.ts`          | Declare `I<Operação>` com `run(params: Operação.Params): Promise<Operação.Response>`. No namespace `Operação`, combine `GetParams` com o contexto interno necessário e derive `Response` de `GetResponse`. Coloque aqui os tipos auxiliares do serviço. |
| `<operação>.service.ts`            | Implemente a interface, as regras de negócio, as consultas e a projeção da resposta.                                                                                                                                                                    |
| `<operação>-service.factory.ts`    | Retorne a interface em `make<Operação>Service()`. Injete `makeLogging()`, `makeDatabase()` e, quando necessário, `makeStorage()`.                                                                                                                       |
| `<operação>.controller.ts`         | Implemente `IController`. Receba a função `() => I<Operação>` e instancie o serviço dentro de `handle` a cada requisição.                                                                                                                               |
| `<operação>-controller.factory.ts` | Retorne `IController` e passe a função `make<Operação>Service` ao construtor sem invocá-la. O serviço guarda contexto mutável.                                                                                                                          |
| `index.ts`                         | Reexporte os outros cinco arquivos. Importe a factory na rota pelo diretório da operação.                                                                                                                                                               |

## HTTP, autenticação e validação

- `src/server.ts` inicia a aplicação. `src/app.ts` carrega os arquivos diretamente em `src/routes/v*/` e monta `/api/<versão>`. Exporte por padrão uma função que recebe `Router` em `src/routes/v1/<domínio>.ts`. Preserve o caminho próprio do Better Auth em `/api/v1/auth/*path`.
- No CRUD administrativo, siga o recurso vizinho. Use por exemplo `GET /professionals` para a coleção, `POST /professional` para criar e `GET|PUT|DELETE /professional/:id` para um registro.
- Preserve a ordem dos controles aplicáveis. Comece com `authAdmin`, valide o papel com `validateRole("MANAGER")` nas escritas que o exigem, processe uploads, aplique `enforceAccess("READ" | "WRITE")` e `enforceLimit` nas criações sujeitas ao plano. Termine com `validateRequest(schema)` quando houver entrada e `adaptRoute(make<Operação>Controller())`.
- Para novos middlewares, siga `src/routes/middlewares/validate-request/`. Implemente `IMiddleware.handle`, monte a factory, exponha a função via `adaptMiddleware` e atualize os índices. O adaptador copia para `req.locals` somente valores avaliados como verdadeiros do corpo de sucesso.
- Mantenha Express nos adaptadores. Use `handle({ data, locals }: Http.IRequest<I…Schema.GetParams>): Promise<Http.IResponse>`. O adaptador achata corpo, parâmetros, query e arquivos. Evite nomes que colidam entre origens.
- **Validação e conversão são etapas distintas.** `ValidateRequestMiddleware` chama `parseAsync` e descarta a saída. Quando depender de coerção, valores padrão ou transformações, passe ao serviço o resultado do parse. O `ListServicesController` usa `listServicesSchema.parse({ query: data }).query`.
- Para multipart, confira o nome em `upload.single(...)` e a entrega do arquivo pelo adaptador. Na criação de profissional, `normalizeFiles()` disponibiliza os arquivos em `locals.normalizedFiles` e `backCreateProfessionalSchema` lê `servicesIds` em JSON.
- Nos fluxos autenticados por organização, acrescente **depois** dos dados externos `userId` de `locals.user.id`, `organizationId` de `locals.session.activeOrganizationId` e `traceId` de `locals.traceId`. Garanta a presença da organização antes de acessar dados restritos. Uma asserção `!` não valida a sessão.
- Use os helpers de `@/infra` para responder. Preserve o status do contrato, inclusive `ok({ ...content })` nos CRUDs existentes. Lance erros específicos como `NotFoundError` e `ConflictError` no serviço e converta-os com `getHttpError` no controller. O adaptador serializa erros com `message` e `code`.

## Serviços e persistência

- Use `BaseService` para logging e `BaseDatabaseService` para operações com banco. Injete interfaces em propriedades `readonly` do construtor e chame `super(logger, database)` na segunda classe. Em `run`, mantenha `@setTraceId` acima de `@setDatabaseContext`. Ambos leem o primeiro argumento. Use `this.log` para incluir o trace.
- Acesse dados da organização por `this.db`. O getter chama `IDatabase.create` com usuário e organização. Revise `src/infra/database/database.factory.ts` e `prisma/prisma.service.ts` para entender `skipTenant`, `skipAudit` e as operações interceptadas. Confira explicitamente o escopo de modelos excluídos e de vínculos aninhados. Evite `basePrisma` nos casos de uso da organização.
- Em listas, tipifique o filtro com o `WhereInput` gerado. Reutilize o mesmo `where` em `findMany` e `count`, use `getPaginationOffset` para `skip` e `take` e `buildPaginationMeta` para `meta`. Verifique os filtros de exclusão e atividade do modelo. Antes de remover registros, confira vínculos e a estratégia de exclusão do domínio.
- Selecione os campos necessários e mapeie relações para o contrato público. Para imagens, use `IStorage` e URLs assinadas. Para alterações de banco, edite `prisma/schema.prisma`, crie uma nova migration em `prisma/migrations` e regenere o cliente em `generated/prisma`. Preserve migrations já aplicadas.
- Mantenha integrações em `src/infra`, variáveis tipadas em `infra/config/environments` e funções reutilizáveis em `src/helpers`. Atualize os `index.ts` e o `.env.example` quando aplicável.

## Verificação

Use chaves em condicionais, imports sem extensão e grupos separados por linha em branco na ordem do `eslint.config.mjs` local. Respeite TypeScript estrito.

- Na raiz, rode `pnpm --filter @reservo/api lint` e `pnpm --filter @reservo/api typecheck`. Se precisar gerar o cliente, use `pnpm --filter @reservo/api prisma:generate` com o ambiente configurado.
- Para iniciar a API, use `pnpm --filter @reservo/api dev`.
- Atualize `requests-bruno/collections/reservo/<Domínio>/` ao alterar endpoints. Confira sucesso, entrada inválida, acesso negado e isolamento entre organizações. Para listas, confira também filtros, paginação e conjunto vazio.
