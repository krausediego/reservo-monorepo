# Reservo — regras do monorepo

Estas regras valem para todo o repositório. Ao trabalhar em uma aplicação, siga também o [guia da API](apps/api/AGENTS.md) ou o [guia da web](apps/web/AGENTS.md). Em mudanças de contrato, confira os dois lados.

## Branches e worktrees

- Crie **sempre** os novos worktrees a partir de `develop`. Execute `git fetch origin develop` antes da criação e use `origin/develop` como base explícita. No Orca, passe `--base-branch origin/develop`.
- Antes de começar a implementação, confirme que `git rev-parse HEAD` e `git rev-parse origin/develop` retornam o mesmo commit no novo worktree.
- Mantenha a `main` inalterada até a publicação da primeira versão em produção. Até lá, direcione as integrações para `develop`.

## Mapa e dependências

| Diretório          | Responsabilidade                                                                  | Referência para começar                          |
| ------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------ |
| `packages/schemas` | `@reservo/schemas` define validação em tempo de execução com Zod                  | `src/professional/list-professionals.schemas.ts` |
| `packages/types`   | `@reservo/types` infere os contratos TypeScript dos schemas                       | `src/professional/update-professional.types.ts`  |
| `apps/api`         | `@reservo/api` expõe os casos de uso via Express e persiste com Prisma/PostgreSQL | `src/routes/v1/professional.ts`                  |
| `apps/web`         | `web` consome a API com React, Vite e TanStack                                    | `src/routes/_app/services/index.tsx`             |

Confira os manifestos de cada workspace antes de executar comandos. O README inicial do Turborepo lista exemplos que não representam os workspaces do Reservo.

- Use Node.js 24 ou superior e a versão do pnpm indicada em `package.json#packageManager`. Instale com `pnpm install` na raiz. Mantenha um único `pnpm-lock.yaml`.
- Declare dependências no workspace consumidor. Referencie pacotes internos com `workspace:*`. Consulte `pnpm-workspace.yaml` para os caminhos e o catálogo de versões.
- Mantenha a direção das dependências. Os schemas são independentes das aplicações, os tipos dependem dos schemas e as aplicações consomem os dois pacotes pela entrada pública. Não importe código de uma aplicação na outra.
- Use `@/` para o `src` da própria aplicação e caminhos relativos para arquivos vizinhos. Prefira exports nomeados e `import type` para símbolos usados apenas como tipos.
- Escreva identificadores em inglês, arquivos e pastas em `kebab-case`, funções e valores em `camelCase`, classes, componentes e tipos em `PascalCase`. Preserve os nomes especiais do roteador. Escreva textos da interface e mensagens de validação em português.
- Siga a formatação local do TypeScript, com dois espaços, aspas duplas e ponto e vírgula. Evite alterações de estilo fora do escopo. Não edite saídas geradas, arquivos `.tsbuildinfo` ou credenciais locais.

## Como definir um contrato

1. Procure a operação no domínio singular em ambos os pacotes. Para um novo caso de uso da API, comece pelo gerador descrito no guia da API, antes de preencher os contratos.
2. Em `packages/schemas/src/<domínio>/<operação>.schemas.ts`, exporte `<operação>Schema` com as seções usadas de `body`, `params` e `query`, e `<operação>ResponseSchema` com o JSON retornado. Reutilize o schema da entidade em `<domínio>.schemas.ts` com `pick`, `omit` ou `extend` conforme a projeção.
3. Em `packages/types/src/<domínio>/<operação>.types.ts`, derive `GetParams` e `GetResponse` dentro do namespace `I<Operação>Schema`. Extraia a seção recebida e use interseção quando o controller combinar várias seções. O exemplo abaixo combina o ID da URL com os campos do corpo.

   ```ts
   export namespace IUpdateProfessionalSchema {
     export type GetParams = z.infer<typeof updateProfessionalSchema>["body"] &
       z.infer<typeof updateProfessionalSchema>["params"];
     export type GetResponse = z.infer<typeof updateProfessionalResponseSchema>;
   }
   ```

4. Reexporte cada arquivo pelo `index.ts` do domínio e cada domínio pelo `src/index.ts` dos dois pacotes. Verifique os imports públicos na API e na web.
5. Mantenha contexto de sessão e tipos Prisma na API, e estado visual na web. Evite duplicar DTOs. Quando a entrada bruta diferir da saída de Zod, distinga `z.input` de `z.infer` e aplique a transformação antes de usar a saída tipada.

Para listas paginadas, estenda `paginationQuerySchema` e use `paginatedResponse(schemaDoItem)`. A primeira página é 1 e o limite padrão é 10. Preserve `{ data, meta }` com `total`, `page`, `limit`, `totalPages`, `hasNextPage` e `hasPrevPage`.

## Verificação

- Rode `pnpm --filter @reservo/schemas typecheck` e `pnpm --filter @reservo/types typecheck` para contratos. Valide também as aplicações consumidoras conforme seus guias.
- A raiz delega tarefas ao Turbo. `pnpm check-types` procura scripts chamados `check-types`, enquanto os pacotes expõem `typecheck`. Confira quais tarefas rodaram. `pnpm format` reescreve arquivos no repositório inteiro.
- Para alterações de ponta a ponta, confira a requisição real, o JSON de resposta e o uso na tela. Registre os comandos executados e eventuais limitações de ambiente.
