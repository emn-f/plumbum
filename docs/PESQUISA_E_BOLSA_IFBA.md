# Pesquisa e Bolsa de Iniciação Científica (IFBA / Grupo Mosaico)

Este documento consolida a fundamentação teórica, o histórico acadêmico e os artefatos de planejamento da pesquisa que originou o **Plumbum** no âmbito do **Grupo de Pesquisa Mosaico** do Instituto Federal da Bahia (IFBA) – Campus Camaçari.

## 1. Identificação do Projeto Original (PIBIC 2021–2022)

- **Título do Projeto / Plano de Trabalho:** *Plataforma de correção de textos - investigação e construção de recursos*
- **Bolsista:** Emanuel Arlan Sousa Silva Ferreira (`emnarlanferreira@gmail.com`)
- **Orientadora:** Lanuza Lima Santos (COCEN / Área: Letras, Linguística e Artes)
- **Instituição / Bolsa:** IFBA – Campus Camaçari (PIBIC / Processo `23285.001305/2021-28`)
- **Período do Relatório Parcial:** `10/10/2021` a `10/03/2022`
- **Período do Relatório Final:** `01/10/2021` a `30/09/2022`
- **Divulgação Científica (CONNEPI):** Resumo submetido/apresentado com o título *"PLATAFORMA DE CORREÇÃO DE TEXTOS - INVESTIGAÇÃO E CONSTRUÇÃO DE RECURSOS"* (Emanuel Arlan Sousa Silva Ferreira, Lanuza Lima Santos), destacando a interlocução entre TI e Letras.

## 2. Fundamentação Teórica e Motivação

- **Lacuna Identificada:** A pesquisa bibliográfica revelou que, embora existam diversas plataformas de correção de textos (em sua maioria pagas, como Corrija-me, Plataforma Redigir, Redação Online, Grammarly, LanguageTool, Hemingway App), há carência de recursos em português voltados ao **processo preliminar de escrita — especificamente o planejamento textual**.
- **Plano de Texto:** Baseado em **Cabral (2013)** (*"O conceito de plano de texto: contribuições para o processo de planejamento da produção escrita"*), produzir um plano baseado em princípio organizacional antes da escrita facilita tanto a compreensão do leitor quanto o desenvolvimento coeso, coerente e com progressão textual clara por parte do autor.
- **Metodologia de Concepção:**
  1. Revisão de literatura (linguística e plataformas digitais).
  2. Elaboração de **Pitches** e **User Journey** (persona *Christian*, estudante produzindo textos em casa nos fins de semana via celular ou notebook, percorrendo 12 passos até iniciar a redação).
  3. Prototipagem visual (wireframe) no **Figma**.
  4. Modelagem (diagramas de classe e Entidade-Relacionamento).
  5. Desenvolvimento do MVP em ReactTS, HTML, CSS, PHP e MySQL (`plumbum` e `plumbum-api`).

## 3. Cronograma de MVP e Roadmap ("Pequenos Sonhos")

Conforme registrado em `cronograma_mvp.md` e `doc_plumbum.md`:

- **Escopo do MVP:**
  - Hospedagem da plataforma (aplicação e banco de dados)
  - Login do professor e login do aluno (autenticação, redefinição de senha, login com Google)
  - Comentários do professor e plugin para comentar texto
  - Melhoria de layout da tela de produção textual e revisão de conteúdo (Lanuza)
  - Salvamento automático da redação e das fichas de planejamento
  - Páginas institucionais: *Metodologia* e *Sobre*
- **Visão de Futuro ("Pequenos Sonhos"):**
  - Refinamento do processo de correção (categorias, títulos, tags)
  - Tela de planejamento mais interativa com feedbacks e análise obrigatória do planejamento
  - Gamificação/rankings, caixas de dicas/explicações
  - Automação de correções mecânicas (ortografia) e uso de IA (ex.: identificar verbos repetidos, chatbot, machine learning sobre dados acumulados)
  - Análise de dados (relatórios, gráficos, desempenho) e escaneamento de texto manuscrito
  - Inclusão de novos gêneros textuais
