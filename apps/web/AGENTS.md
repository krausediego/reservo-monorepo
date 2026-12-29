# Reservo Web — regras de implementação

Siga as [regras da raiz](../../AGENTS.md) para branches, contratos e dependências. Este guia cobre a aplicação React com Vite em `apps/web`.

## Onde criar arquivos

Para uma nova tela administrativa, siga `src/routes/_app/services/index.tsx` e `src/modules/app/services/`. Compare com `professionals/` para distinguir a estrutura comum das regras de Serviços. Crie apenas as partes usadas pela funcionalidade.

| Caminho relativo a `src/`                                                        | Conteúdo                                                                    |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `routes/_app/<recurso>/index.tsx`                                                | Rota, validação da busca, composição da página e limites de Suspense        |
| `modules/app/<recurso>/api/<operação>.api.ts`                                    | Uma função HTTP tipada por operação                                         |
| `modules/app/<recurso>/<recurso>.keys.ts`                                        | Chaves de cache do recurso                                                  |
| `modules/app/<recurso>/<recurso>.queries.ts`                                     | Opções compartilhadas entre consultas                                       |
| `modules/app/<recurso>/hooks/use-<operação>-{query,suspense-query,mutation}.tsx` | Hooks de leitura e escrita                                                  |
| `modules/app/<recurso>/components/`                                              | Filtros, ações, colunas, cards, tabelas, diálogos e formulários específicos |
| `modules/app/<recurso>/helpers/`                                                 | Funções de apresentação e transformação do recurso                          |

- Use o plural para módulos de coleção, como `services` e `professionals`. Mantenha autenticação em `modules/auth` e cadastro inicial em `modules/onboarding`. Reexporte a API pública de cada subpasta pelo respectivo `index.ts`, sem duplicar exports.
- Deixe componentes, hooks, tipos e funções específicos junto ao módulo. Para uso transversal, procure primeiro em `src/components`, `src/hooks`, `src/types`, `src/helpers` e `src/api`. Clientes e integração com bibliotecas ficam em `src/lib`.
- Use componentes funcionais nomeados, tipos de props como `AppProps` e hooks com prefixo `use`. Use `import type` para tipos e derive tipos de itens do retorno, por exemplo `IListServicesSchema.GetResponse["data"][number]`.

## Rotas e sessão

- `main.tsx` cria o `QueryClient` e o router. `app.tsx` fornece os providers de consultas, tema, navegação e notificações. Reutilize essas instâncias.
- Exporte `Route` com `createFileRoute` e o identificador correspondente ao arquivo, por exemplo `"/_app/services/"`. Os layouts usam `layout.tsx` e `Outlet`. O plugin do TanStack Router em `vite.config.ts` gera `src/routeTree.gen.ts`. Nunca o edite manualmente.
- Escolha o layout de acordo com o acesso. `_auth` redireciona sessões ativas, `_app` exige sessão e estabelecimento e `_onboarding` recebe usuários autenticados sem estabelecimento. Preserve `beforeLoad`, `loadAuthContext` e os redirecionamentos existentes. Use `authClient` de `@/lib/better-auth` para autenticação.
- Se houver entrada no menu, atualize a configuração de navegação de `components/app-sidebar/utils/menu-items.ts` ou `components/settings-sidebar/helpers/menu-items.ts`.

## Da requisição ao cache

1. Em `api/`, use `clientAPI` de `@/lib/axios`. Ele configura `VITE_BASE_URL_API`, credenciais e mensagens de erro. Exporte funções como `listServicesApi(params: IListServicesSchema.GetParams): Promise<IListServicesSchema.GetResponse>`. Tipifique a chamada Axios e devolva `data`.
2. Confira verbo, caminho e serialização em `apps/api/src/routes/v1/` e no schema. Converta filtros para o formato esperado pelo endpoint. Para multipart, siga `create-professional.api.ts`, que monta `FormData` e serializa `servicesIds` com `JSON.stringify`. Uma asserção de tipo não converte os dados.
3. Em `<recurso>.keys.ts`, derive chaves de uma raiz estável como `servicesKeys.all()`. Inclua na chave de listagem todos os parâmetros que alteram a resposta, inclusive filtros e paginação. Separe chaves de resumo, categorias e detalhes.
4. Quando mais de um hook usar a mesma consulta, compartilhe `queryOptions` em `<recurso>.queries.ts`. Para configurações externas, omita `queryKey` e `queryFn` de `UseQueryOptions`. Use `useQuery` para estados explícitos e `useSuspenseQuery` sob `Suspense` com o skeleton correspondente.
5. Centralize a escrita em `use<Operação>Mutation` com `useMutation`, `useQueryClient` e feedback do Sonner. Após sucesso, atualize ou recarregue listas e resumos afetados. Para `setQueriesData`, restrinja a atualização a caches com o mesmo formato e preserve `meta`. Se uma edição mudar a participação nos filtros, recarregue os resultados.

## Listas e formulários

- Componha a tela com `ContentLayout` e ações em `page-actions.tsx`. Quando houver duas visualizações, use `Tabs`, `DataCards` e `DataTable`. Compartilhe as definições de `columns.tsx` e separe as ações do registro em `actions.tsx`.
- Valide filtros de URL com Zod em `validateSearch`. Alinhe as chaves de `FilterDefinition[]` em `filters.tsx` com a rota. Use `DataFilters`, que já integra `useUrlFilters`, e leia a busca com `useSearch({ from: ... })`. Preserve os filtros ao alternar as visualizações.
- Para paginação remota, use `PaginationState` e `useTable` com `manualPagination: true`. Envie `pageIndex + 1` e `pageSize` como `page` e `limit`. Alimente a tabela com `data` da resposta e `rowCount` com `meta.total`.
- Separe `<operação>-dialog.tsx` de `<operação>-form.tsx`. No diálogo configure `useForm`, `defaultValues` e `zodResolver(createServiceSchema.shape.body)` ou o schema equivalente. Tipifique com `GetParams` quando ele corresponder aos campos. Acrescente IDs da rota no envio quando não fizerem parte do formulário.
- Passe `mutateAsync` a `DialogForm`, que já fornece `FormProvider` e aguarda o envio antes de fechar. Nos campos, use `useFormContext`, `Controller`, `Field`, `FieldLabel` e `FieldError`. Vincule `htmlFor` ao `id` e sinalize erros com `aria-invalid`.
- Reutilize `@/components/ui`, tokens de `styles/tailwind.css`, `cn` de `@/lib/utils` e ícones de `lucide-react`. Use os helpers de moeda e tempo para exibição, preservando centavos e minutos no contrato.

## Verificação

Na raiz, rode `pnpm --filter web lint` e `pnpm --filter web build` (TypeScript e Vite). Use `pnpm --filter web dev` para gerar as rotas durante o desenvolvimento. Confira no navegador o acesso à rota, filtros após recarregar a página, carregamento, lista vazia, erros de formulário e atualização dos dados após salvar.
