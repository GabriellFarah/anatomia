# Lentes por linguagem

A ideia central costuma ser o melhor tema para o passo a passo. Use como ponto de partida e confira na documentação oficial o que depender de versão.

| Linguagem | Ideia central | O que mostrar na memória ou nas faixas | Armadilhas típicas |
|---|---|---|---|
| JavaScript / TypeScript | Uma linha de execução só; o que demora volta depois, por filas | Pilha, microtasks, tasks | `this`, `==`, referência compartilhada, `forEach` com `await`; em TS, tipos somem ao executar |
| Python | Nomes são etiquetas presas a objetos | Nomes apontando para objetos | Argumento padrão mutável, `is` e `==`, cópia rasa, closure em laço |
| Java / C# | Tudo se organiza em tipos, verificados antes de rodar numa máquina virtual | Pilha e heap | `==` entre objetos, null, tipos por valor e por referência |
| Kotlin / Swift | Ausência de valor faz parte do tipo | Opcional cheio e vazio | `!!` / `!`, cópia de struct, ciclos de referência em Swift |
| C | Memória é uma fila de bytes com endereços, e você cuida dela | Endereços e ponteiros | Estouro de buffer, uso após `free`, `sizeof` de ponteiro |
| C++ | A vida do objeto controla o recurso (RAII) | Construção e destruição por escopo | Cópia acidental, referência pendente, uso após `move` |
| Rust | Cada valor tem um dono; o compilador acompanha os empréstimos | Dono, empréstimos, momento do `drop` | Uso após move, `&mut` simultâneo, `String` e `&str` |
| Go | Peças simples e goroutines que conversam por canais | Goroutines e canal | Slices que dividem o mesmo array, interface com nil dentro, goroutine vazada |
| Ruby | Tudo é objeto que recebe mensagens | Objeto, mensagem, método achado | Símbolo e string, bloco/proc/lambda, só `nil` e `false` são falsos |
| PHP | Tradicionalmente, cada requisição nasce e morre do zero | Ciclo da requisição | `==`, referência deixada por `foreach`, array copiado por valor |
| SQL | Você descreve o resultado; a ordem lógica não é a ordem escrita | Tabela intermediária após cada cláusula | `NULL`, `WHERE` e `HAVING`, linhas duplicadas por `JOIN` |
| Haskell / Elixir | Valores não mudam; programas transformam dados | Expressão reduzida ou processos e mensagens | Preguiça acumulando memória; em Elixir, `=` é casamento de padrão |
| Bash | Tudo é texto que passa de um processo a outro | Texto antes e depois da expansão | Variável sem aspas, código de saída ignorado, subshell |
| CSS | Várias regras disputam cada propriedade, e a cascata decide | Regras candidatas e vencedora | Especificidade, contexto de empilhamento, margens que colapsam |

Para linguagens fora da lista, responda: quem cuida da memória? Quando os erros aparecem? O que acontece ao passar um valor para uma função? Como duas coisas ocorrem ao mesmo tempo? A resposta mais incomum costuma ser a ideia central.
