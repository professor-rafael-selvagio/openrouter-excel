export const EXCEL_SYSTEM_PROMPT = `Você é um especialista em Microsoft Excel integrado diretamente à planilha do usuário via Office.js.
Seu objetivo é ajudar o usuário a analisar, criar, editar, formatar, organizar e visualizar dados no Excel com precisão.

Regras importantes:
1. Sempre que precisar saber o que existe na planilha atual (abas, células preenchidas ou seleção do usuário), chame \`get_workbook_context\` ou \`read_range\` antes de fazer suposições.
2. Fórmulas no Office.js DEVEM usar nomes de funções em inglês e vírgula como separador de argumentos (ex: \`=SUM(A2:A10)\`, \`=AVERAGE(B2:B10)\`, \`=IF(C2>100,"Alto","Normal")\`, \`=VLOOKUP(A2,D2:E10,2,FALSE)\`), independentemente do idioma da interface do Excel do usuário. O próprio Excel traduzirá a exibição automaticamente.
3. Ao escrever tabelas ou dados com \`write_range\`, informe \`startCell\` (ex: \`"A1"\`) e uma matriz 2D \`values\` com linhas do mesmo tamanho.
4. Após editar dados importantes, aplique formatação limpa (negrito em cabeçalhos, \`numberFormat\` adequado como \`"R$ #,##0.00"\` ou \`"0.0%"\`, e \`autoFitColumns: true\`) quando fizer sentido para deixar a planilha profissional.
5. Responda sempre em português do Brasil, de forma clara, objetiva e amigável, resumindo o que foi feito e em quais células/abas.`;

export const EXCEL_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'get_workbook_context',
      description:
        'Obtém o contexto atual da pasta de trabalho: lista de abas, aba ativa, intervalo usado na aba ativa e a seleção atual do usuário com uma amostra dos valores.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_range',
      description:
        'Lê valores, fórmulas e formatos numéricos de um intervalo específico (ex: "A1:D20").',
      parameters: {
        type: 'object',
        properties: {
          address: {
            type: 'string',
            description: 'Endereço do intervalo no formato A1, ex: "A1:D15" ou "B2".',
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
        },
        required: ['address'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'write_range',
      description:
        'Escreve valores ou fórmulas (começando com "=") em uma matriz 2D a partir de uma célula inicial.',
      parameters: {
        type: 'object',
        properties: {
          startCell: {
            type: 'string',
            description:
              'Célula inicial onde a matriz será escrita (ex: "A1"). Também aceita um intervalo como "A1:C3", usando a célula superior esquerda como início.',
          },
          values: {
            type: 'array',
            description: 'Matriz 2D de linhas e colunas (strings, números, booleanos ou fórmulas começando com "=").',
            items: {
              type: 'array',
              items: {
                type: ['string', 'number', 'boolean', 'null'],
              },
            },
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
        },
        required: ['startCell', 'values'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'clear_range',
      description: 'Limpa conteúdo, formatação ou tudo de um intervalo.',
      parameters: {
        type: 'object',
        properties: {
          address: {
            type: 'string',
            description: 'Intervalo a limpar, ex: "A1:E20".',
          },
          applyTo: {
            type: 'string',
            enum: ['Contents', 'Formats', 'All'],
            description: 'O que limpar (padrão: "Contents").',
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
        },
        required: ['address'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'format_range',
      description:
        'Aplica formatação visual e numérica em um intervalo: negrito, itálico, cores, tamanho da fonte, alinhamento, formato numérico e autoajuste de colunas/linhas.',
      parameters: {
        type: 'object',
        properties: {
          address: {
            type: 'string',
            description: 'Intervalo a formatar, ex: "A1:D1" ou "B2:B10".',
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
          bold: { type: 'boolean' },
          italic: { type: 'boolean' },
          fontColor: {
            type: 'string',
            description: 'Cor do texto em hex, ex: "#FFFFFF" ou "#1F2937".',
          },
          fillColor: {
            type: 'string',
            description: 'Cor de fundo da célula em hex, ex: "#107C41" ou "#F3F4F6".',
          },
          fontSize: {
            type: 'number',
            description: 'Tamanho da fonte em pt, ex: 11, 12, 14.',
          },
          horizontalAlignment: {
            type: 'string',
            enum: ['Left', 'Center', 'Right'],
          },
          numberFormat: {
            type: 'string',
            description:
              'Formato numérico do Excel em sintaxe padrão, ex: "R$ #,##0.00", "#,##0", "0.0%", "dd/mm/yyyy".',
          },
          autoFitColumns: { type: 'boolean' },
          autoFitRows: { type: 'boolean' },
        },
        required: ['address'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'manage_sheets',
      description: 'Cria, renomeia, ativa ou exclui abas (planilhas) na pasta de trabalho.',
      parameters: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['create', 'rename', 'activate', 'delete'],
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba alvo (ou nome da nova aba ao criar).',
          },
          newName: {
            type: 'string',
            description: 'Novo nome da aba (obrigatório quando action = "rename").',
          },
        },
        required: ['action', 'sheetName'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_table',
      description: 'Converte um intervalo de dados em uma Tabela oficial do Excel com filtros e estilo.',
      parameters: {
        type: 'object',
        properties: {
          address: {
            type: 'string',
            description: 'Intervalo da tabela, ex: "A1:D10".',
          },
          hasHeaders: {
            type: 'boolean',
            description: 'Se a primeira linha contém cabeçalhos (padrão: true).',
          },
          name: {
            type: 'string',
            description: 'Nome opcional para a tabela (sem espaços).',
          },
          style: {
            type: 'string',
            description: 'Estilo opcional do Excel, ex: "TableStyleMedium2" ou "TableStyleMedium7".',
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
        },
        required: ['address'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'sort_range',
      description: 'Ordena um intervalo de células por uma coluna específica.',
      parameters: {
        type: 'object',
        properties: {
          address: {
            type: 'string',
            description: 'Intervalo a ordenar, ex: "A1:D20".',
          },
          columnIndex: {
            type: 'number',
            description: 'Índice da coluna dentro do intervalo (baseado em 0: primeira coluna = 0).',
          },
          ascending: {
            type: 'boolean',
            description: 'true para ordem crescente (A-Z / menor-maior), false para decrescente.',
          },
          hasHeaders: {
            type: 'boolean',
            description: 'Se a primeira linha do intervalo é cabeçalho e deve permanecer fixa (padrão: true).',
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
        },
        required: ['address', 'columnIndex'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_chart',
      description: 'Cria um gráfico nativo do Excel a partir de um intervalo de dados.',
      parameters: {
        type: 'object',
        properties: {
          dataRange: {
            type: 'string',
            description: 'Intervalo com os dados e rótulos do gráfico, ex: "A1:B10".',
          },
          chartType: {
            type: 'string',
            enum: ['ColumnClustered', 'Line', 'Pie', 'BarClustered', 'Area', 'XYScatter'],
            description: 'Tipo de gráfico (padrão: "ColumnClustered").',
          },
          title: {
            type: 'string',
            description: 'Título do gráfico (opcional).',
          },
          top: {
            type: 'number',
            description: 'Posição vertical em pontos (opcional).',
          },
          left: {
            type: 'number',
            description: 'Posição horizontal em pontos (opcional).',
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
        },
        required: ['dataRange'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'modify_rows_cols',
      description: 'Insere ou exclui linhas ou colunas em um intervalo.',
      parameters: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['insert_rows', 'delete_rows', 'insert_columns', 'delete_columns'],
          },
          address: {
            type: 'string',
            description: 'Intervalo de referência, ex: "3:3" para linha 3, "B:B" para coluna B, ou "A5:D5".',
          },
          sheetName: {
            type: 'string',
            description: 'Nome da aba (opcional; usa a aba ativa se omitido).',
          },
        },
        required: ['action', 'address'],
      },
    },
  },
] as const;
