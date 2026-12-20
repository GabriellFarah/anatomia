---
name: anatomia
description: Disseca uma linguagem de programação (ou um recurso dela, ou um trecho de código) em partes nomeadas e gera uma página HTML visual e interativa, em torno de um projeto real e visual (um jogo, um site, uma aplicação), que varia a cada vez, com imagens capturadas do programa rodando e ligadas às linhas do código, execução passo a passo com a memória visível, armadilhas e exercícios. Use sempre que a pessoa quiser aprender ou entender como uma linguagem funciona, mesmo sem dizer "anatomia". Exemplos - "/anatomia JavaScript", "anatomia do Python", "como funciona Rust?", "quero aprender Go", "me explica o async do JavaScript", "disseca esse código", "venho do Java e quero entender Kotlin", "anatomy of SQL". Não use para corrigir bugs, revisar código ou implementar funcionalidades.
---

# Anatomia

Comando: `/anatomia <linguagem, recurso ou código>`, por exemplo `/anatomia JavaScript`, `/anatomia async do Python` ou `/anatomia Python com um jogo`. O texto após o comando é o assunto; corrija erros de digitação evidentes ("Javascrip") sem perguntar. Sem texto, pergunte qual linguagem dissecar.

Produza um arquivo HTML único, com duas páginas ligadas por botões na barra do topo (**Estrutura do Código** e **Na Prática**), que separe a linguagem em peças e mostre como elas trabalham juntas. A pessoa deve sair com um **modelo mental**: olhar um código novo, reconhecer as peças e prever o que ele faz. Uma lista de sintaxe não entrega isso; por isso tudo parte de um projeto real, que dá para ver funcionando, e volta para ele.

## Antes de criar, veja a coleção

As anatomias prontas ficam na pasta `Anatomias` do usuário. Comece por:

```
node scripts/colecao.mjs listar "<linguagem ou recurso>"
```

- **Lista vazia:** crie uma.
- **Já existe alguma e a pessoa não disse o que quer:** pergunte uma vez, citando os exemplos guardados: abrir uma delas ou criar uma nova com outro exemplo. Refazer demora, e muitas vezes ela só quer rever.
- **A pessoa pediu um tema ("JavaScript com uma loja") ou uma "nova":** siga o pedido sem perguntar. Se o tema pedido já estiver guardado, ofereça abrir.
- **Código colado:** pule esta etapa.

Para abrir uma guardada, rode `servir.mjs` com o caminho que a lista devolveu. Não regenere nem altere nada.

## 1. Escolha o corte

| Pedido | Corte | O que entra |
|---|---|---|
| Uma linguagem ("anatomia do Go") | Corpo inteiro | Todas as seções |
| Um recurso ("closures em JS") | Órgão | Projeto visual pequeno dissecado, 2 a 4 peças, passo a passo, armadilhas, exercícios |
| Um código colado | Espécime | O código da pessoa dissecado, passo a passo, só as peças que aparecem nele |

Deduza do pedido e da conversa o nível da pessoa e a linguagem que ela já conhece. Sem pistas, assuma alguém que sabe o que é variável e função, mas nunca usou esta linguagem, e diga isso na resposta. Só pergunte se a linguagem não estiver clara.

Escreva no idioma da pessoa, inclusive os `labels` do modelo. Mantenha palavras-chave e termos técnicos no original, explicados na primeira vez.

## 2. Ache a ideia central

Antes de escrever, complete: "Se você entender só uma coisa sobre esta linguagem, entenda que ___". Essa frase decide o que o passo a passo demonstra. Leia `references/lentes.md` para ver a ideia central e as armadilhas de cada família.

## 3. Crie o projeto visual

Escolha um projeto pequeno cujo resultado apareça numa tela: um jogo, um gráfico, um caixa de loja. Vale para qualquer linguagem. Varie o exemplo: a lista da coleção mostra o que a pessoa já viu, e o próximo deve ser de outro tipo (depois de um jogo em JavaScript, um site). Leia `references/projetos.md`, que traz os tipos e as sugestões por linguagem, o modo de obter imagens em cada caso e o formato das cenas.

O código explicado fica num arquivo só, com 80 linhas ou menos, porque cada linha dele será explicada. Em "Na Prática" ele aparece em até dois trechos de 15 a 40 linhas. Ele usa de 8 a 12 peças importantes de modo natural e idiomático na versão atual. Deixe o desenho e a montagem em arquivos à parte. Evite `foo`, `bar` e `Animal/Dog`, que mostram a sintaxe e escondem o motivo de ela existir.

Planeje as imagens junto com o texto: para cada peça, armadilha e pergunta, qual momento da tela prova o que está escrito? As imagens são capturas do programa rodando naquele estado. Nunca apresente um desenho feito à mão como se fosse captura. No corte Espécime, se o código da pessoa não desenha nada, mostre o efeito dele sobre os dados.

Antes de começar, veja se a linguagem está instalada. Se não estiver, pergunte se a pessoa quer instalar ou seguir com ilustrações identificadas.

## 4. Monte a página

Copie `assets/modelo.html`, ajuste `lang`, `title` e o bloco `config`, e troque `<!-- CONTEUDO -->` pelas seções. A marcação de cada componente está em `references/componentes.md`; leia antes de escrever. O modelo já traz estilo, temas claro e escuro, botão de PDF e interação, então escreva só conteúdo.

As duas páginas existem em todos os cortes. Elas respondem a perguntas diferentes, e misturá-las cansa quem começa: a primeira diz o que cada comando significa; a segunda, o que ele provoca no projeto.

### Página 1: Estrutura do Código

1. **Abertura**: o projeto primeiro. Uma frase que qualquer pessoa entende, dizendo para que a linguagem serve e o que ela faz neste projeto, a imagem dele e dois botões, "Jogar agora" (ou "Usar agora", "Ver funcionando") e "Entender o código". Nada de tipagem, memória ou outro termo técnico aqui: é a primeira coisa que um iniciante lê.
2. **O código em blocos**: o arquivo do projeto inteiro, em ordem, dividido em blocos com nome ("criar a nave", "ouvir o teclado"). Cada bloco diz para que serve o conjunto, mostra uma imagem pequena do que ele provoca e explica cada linha ao lado dela. Diga o que a linha faz neste programa, não só o que o comando significa: "se a tecla for a barra de espaço, dispara um tiro". Linhas que só fecham blocos podem ser agrupadas.
3. **Comandos**: no bloco em que um comando, símbolo ou método aparece pela primeira vez, explique-o por completo e uma vez só: uma frase que começa com "Serve para", um exemplo mínimo com a saída real e, se houver, o engano comum. Nas outras aparições ele fica clicável e reabre essa explicação. Inclua os símbolos que confundem iniciantes (`{ }`, `=>`, `:=`, `&&`).
4. **Todos os comandos**: lista de consulta, montada pelo modelo a partir dos comandos.
5. **Ficha técnica**: tipagem, execução, memória e onde roda, no fim da página, cada item com uma frase simples.

Aqui, escreva para quem nunca programou, mesmo que a pessoa saiba outra linguagem: frases curtas, sem termo técnico que ainda não tenha sido explicado.

### Página 2: Na Prática

1. **Abertura**: só o título "Na Prática" e uma frase.
2. **O projeto**: para usar ali mesmo, se rodar no navegador, com de 3 a 6 controles que trocam números do código enquanto ele roda (veja "Mexa nos valores" em `references/componentes.md`). Nas outras linguagens, a imagem do resultado final e, se ajudar, duas capturas com um valor trocado.
3. **Programa dissecado**: a tela e o código com os mesmos números, e uma nota por número. Se o caminho do arquivo-fonte até rodar for a chave da linguagem, inclua-o depois.
4. **As peças**: de 5 a 8, cada uma com imagens de antes e depois.
5. **Passo a passo**: a ideia central em câmera lenta, com a memória e a tela a cada linha.
6. **Missões**: de 3 a 5, da mais fácil à mais difícil. Entender lendo não é o mesmo que conseguir escrever. Se o projeto roda no navegador, a pessoa edita um trecho do código e a página confere; nas outras linguagens, ela escolhe entre versões do código, todas executadas por você. Veja "Missões" em `references/componentes.md`.
7. **Armadilhas**: de 3 a 5, com código, o que se espera, o que acontece e por quê. Mostre o defeito na tela, ao lado da versão certa.
8. **Tradução**: comparação com a linguagem que a pessoa conhece. Sem essa informação, omita.
9. **Teste seu modelo mental**: de 3 a 5 perguntas do tipo "o que aparece na tela?", com a imagem na resposta.

Ligue as páginas nos dois sentidos: cada bloco e comando aponta para o ponto do projeto em que aparece, e cada peça aponta para os comandos que usa.

As cores identificam cinco sistemas, sempre com o mesmo sentido em toda a página:

| `data-s` | Sistema | Pergunta que responde |
|---|---|---|
| `dados` | Dados | Que valores existem e onde moram? |
| `fluxo` | Fluxo | O que decide a próxima linha? Inclui erros |
| `acao` | Ação | Como empacoto comportamento? Funções, métodos |
| `tempo` | Tempo | O que acontece junto ou depois? |
| `mundo` | Mundo | Como falo com o que está fora? Módulos, E/S |

Cada peça responde, em poucas linhas: **o que é**, **por que existe** (o problema sem ela) e **como aparece num código real**. Use analogia só quando ela previr o comportamento certo, e diga onde ela falha se isso puder enganar.

Com as seções prontas, gere as imagens:

```
node scripts/capturar.mjs projeto-<linguagem>/cenas.json anatomia-<linguagem>.html
```

Depois olhe cada uma ao lado do texto que a explica.

## 5. Humanize o texto

A página ensina melhor quando parece escrita por uma pessoa que conhece o assunto. Com a página montada:

1. Guarde uma cópia dela numa pasta temporária, como `antes.html`.
2. Carregue a skill `humanizer`, se estiver disponível na sessão. Se não estiver, leia `references/humanizer/HUMANIZER.md`, a cópia que acompanha esta skill.
3. Leia `references/texto.md`, que adapta as regras ao português e ao texto técnico e diz o que não pode mudar. Ele prevalece sobre a Humanizer.
4. Revise a prosa da página inteira, incluindo a explicação das linhas, os comandos e as notas do passo a passo. Leia tudo em sequência: repetição de esqueleto entre as peças só aparece assim.
5. Rode `node scripts/comparar.mjs <antes.html> <pagina.html>`. Ele acusa qualquer mudança em código, saída, dados ou estrutura, e avisa sobre termos que sumiram ou surgiram. Corrija os erros antes de seguir.

Faça isso sem mostrar a revisão à pessoa, a menos que ela peça.

## 6. Confira

Saída errada ensina um modelo mental errado, e a pessoa ainda não tem como perceber. Então:

- Com Node disponível, rode `node scripts/verificar.mjs <pagina.html>`. Ele checa marcadores, pinos, imagens, passos, configuração, atalhos entre as páginas e se todo comando usado no código foi explicado, executa os blocos com `data-run` e compara com a saída escrita na página. Os blocos são executados de verdade: use `data-run` só em código inofensivo que você escreveu. Código colado pela pessoa só deve rodar depois de lido, e nunca se apagar arquivos, acessar a rede ou mexer no sistema.
- Se houver missões com código editável, rode `node scripts/missoes.mjs <pagina.html>`. Ele faz cada uma num navegador: o código original não pode passar, e a solução da página tem de passar.
- Sem o runtime da linguagem, não instale nada por conta própria. Revise à mão, deixe os blocos sem `data-run` e avise na página e na resposta que saídas e imagens são esperadas, não executadas.
- Com navegador disponível, teste os dois botões, um comando clicável, um atalho entre as páginas, o projeto, os extremos de cada controle de valor, uma missão com erro de escrita, o passo a passo e a largura de celular. Gere também o PDF e veja as páginas.

## 7. Entregue no navegador

Salve a página como `anatomia-<linguagem>.html` e, depois de conferi-la, guarde-a na coleção:

```
node scripts/colecao.mjs guardar anatomia-<linguagem>.html projeto-<linguagem> --assunto "<linguagem ou recurso>" --tipo <jogo|site|aplicacao> --exemplo "<nome curto do exemplo>"
```

O comando copia a página e o projeto e imprime o caminho guardado. Use `--atualizar` só para corrigir a mesma anatomia. Não guarde a dissecação de um código colado sem perguntar, porque ele pode ser privado. Se não der para gravar na pasta, siga com o arquivo local e avise.

Inicie o servidor local com o caminho guardado, **em segundo plano**, pois ele continua rodando:

```
node scripts/servir.mjs <pagina.html>
```

Ele imprime o endereço `http://localhost:<porta>/` e abre a página no navegador padrão. Abra uma vez só. A página oferece:

- **Estrutura do Código / Na Prática**: trocam de página sem recarregar, e cada uma lembra onde a pessoa parou.
- **Claro / Escuro**: a escolha fica salva no próprio navegador, sem banco de dados.
- **Baixar PDF**: gera um documento só, com as duas páginas, no tema que está na tela, com todos os passos e respostas visíveis. Usa o Edge, Chrome ou Chromium já instalado; se não houver, abre a impressão do navegador.

O servidor só aceita conexões da própria máquina e se encerra após 30 minutos sem a página aberta. Se ele tiver parado, rode o comando de novo ou abra o HTML direto: o tema continua funcionando e o PDF passa a usar a impressão do navegador, onde pode ser preciso marcar "Gráficos de segundo plano".

Sem Node, entregue o HTML e explique essa diferença. Em ambientes na nuvem, como o claude.ai, o localhost não chega ao computador da pessoa: entregue apenas o HTML.

Na conversa, diga o endereço, que a anatomia ficou guardada na pasta `Anatomias`, a ideia central, o que foi ou não executado, se as imagens são capturas ou ilustrações, e dois cortes possíveis para continuar (por exemplo, `/anatomia borrow checker do Rust`).
