import type { SelectionSummary } from '../types';

export function isExcelHostAvailable(): boolean {
  return typeof Excel !== 'undefined' && typeof Excel.run === 'function';
}

export async function getSelectionSummary(): Promise<SelectionSummary | null> {
  if (!isExcelHostAvailable()) return null;

  try {
    return await Excel.run(async (context) => {
      const sheets = context.workbook.worksheets;
      const activeSheet = sheets.getActiveWorksheet();
      const selection = context.workbook.getSelectedRange();

      sheets.load('items/name');
      activeSheet.load('name');
      selection.load('address');
      await context.sync();

      const shortAddress = selection.address.includes('!')
        ? selection.address.split('!')[1]
        : selection.address;

      return {
        sheetName: activeSheet.name,
        address: shortAddress,
        sheetsCount: sheets.items.length,
      };
    });
  } catch {
    return null;
  }
}

function getTargetSheet(context: Excel.RequestContext, sheetName?: unknown): Excel.Worksheet {
  if (typeof sheetName === 'string' && sheetName.trim()) {
    return context.workbook.worksheets.getItem(sheetName.trim());
  }
  return context.workbook.worksheets.getActiveWorksheet();
}

function normalizeGrid(rawValues: unknown): (string | number | boolean)[][] {
  if (!Array.isArray(rawValues) || rawValues.length === 0) {
    throw new Error('O parâmetro "values" deve ser uma matriz 2D não vazia.');
  }

  const rows: unknown[][] = rawValues.map((row) => (Array.isArray(row) ? row : [row]));
  const maxCols = Math.max(...rows.map((r) => r.length), 1);

  return rows.map((row) => {
    const normalized: (string | number | boolean)[] = [];
    for (let c = 0; c < maxCols; c++) {
      const cell = c < row.length ? row[c] : '';
      if (cell === null || cell === undefined) {
        normalized.push('');
      } else if (typeof cell === 'string' || typeof cell === 'number' || typeof cell === 'boolean') {
        normalized.push(cell);
      } else {
        normalized.push(String(cell));
      }
    }
    return normalized;
  });
}

function mapChartType(chartType?: unknown): Excel.ChartType {
  switch (chartType) {
    case 'Line':
      return Excel.ChartType.line;
    case 'Pie':
      return Excel.ChartType.pie;
    case 'BarClustered':
      return Excel.ChartType.barClustered;
    case 'Area':
      return Excel.ChartType.area;
    case 'XYScatter':
      return Excel.ChartType.xyscatter;
    case 'ColumnClustered':
    default:
      return Excel.ChartType.columnClustered;
  }
}

function mapAlignment(alignment?: unknown): Excel.HorizontalAlignment | null {
  switch (alignment) {
    case 'Left':
      return Excel.HorizontalAlignment.left;
    case 'Center':
      return Excel.HorizontalAlignment.center;
    case 'Right':
      return Excel.HorizontalAlignment.right;
    default:
      return null;
  }
}

export async function executeExcelTool(
  name: string,
  args: Record<string, unknown>
): Promise<Record<string, unknown>> {
  if (!isExcelHostAvailable()) {
    return {
      error:
        'Office.js / Excel não detectado nesta janela. Abra o suplemento dentro do Microsoft Excel para manipular planilhas.',
    };
  }

  try {
    return await Excel.run(async (context) => {
      switch (name) {
        case 'get_workbook_context': {
          const sheets = context.workbook.worksheets;
          const activeSheet = sheets.getActiveWorksheet();
          const selection = context.workbook.getSelectedRange();
          const usedRange = activeSheet.getUsedRangeOrNullObject(true);

          sheets.load('items/name');
          activeSheet.load('name');
          selection.load(['address', 'values', 'formulas', 'rowCount', 'columnCount']);
          usedRange.load(['address', 'rowCount', 'columnCount', 'isNullObject']);

          await context.sync();

          const sampleValues = selection.values.slice(0, 20).map((r) => r.slice(0, 12));

          return {
            sheets: sheets.items.map((s) => s.name),
            activeSheet: activeSheet.name,
            usedRange: usedRange.isNullObject
              ? null
              : {
                  address: usedRange.address,
                  rowCount: usedRange.rowCount,
                  columnCount: usedRange.columnCount,
                },
            selection: {
              address: selection.address,
              rowCount: selection.rowCount,
              columnCount: selection.columnCount,
              sampleValues,
            },
          };
        }

        case 'read_range': {
          const address = String(args.address ?? '').trim();
          if (!address) return { error: 'Informe o endereço do intervalo (address).' };

          const sheet = getTargetSheet(context, args.sheetName);
          const range = sheet.getRange(address);
          range.load(['address', 'values', 'formulas', 'numberFormat', 'rowCount', 'columnCount']);
          await context.sync();

          return {
            address: range.address,
            rowCount: range.rowCount,
            columnCount: range.columnCount,
            values: range.values,
            formulas: range.formulas,
            numberFormat: range.numberFormat,
          };
        }

        case 'write_range': {
          const startCell = String(args.startCell ?? args.address ?? '').trim();
          if (!startCell) return { error: 'Informe startCell (ex: "A1").' };

          const grid = normalizeGrid(args.values);
          const rowCount = grid.length;
          const colCount = grid[0].length;

          const sheet = getTargetSheet(context, args.sheetName);
          const anchor = sheet.getRange(startCell).getCell(0, 0);
          const targetRange = anchor.getResizedRange(rowCount - 1, colCount - 1);
          targetRange.values = grid;
          targetRange.load('address');
          await context.sync();

          return {
            address: targetRange.address,
            rowsWritten: rowCount,
            colsWritten: colCount,
            message: `Dados escritos em ${targetRange.address}.`,
          };
        }

        case 'clear_range': {
          const address = String(args.address ?? '').trim();
          if (!address) return { error: 'Informe o intervalo (address).' };

          const sheet = getTargetSheet(context, args.sheetName);
          const range = sheet.getRange(address);
          const applyToArg = String(args.applyTo ?? 'Contents');
          const applyTo =
            applyToArg === 'All'
              ? Excel.ClearApplyTo.all
              : applyToArg === 'Formats'
                ? Excel.ClearApplyTo.formats
                : Excel.ClearApplyTo.contents;

          range.clear(applyTo);
          range.load('address');
          await context.sync();

          return {
            address: range.address,
            message: `Intervalo ${range.address} limpo (${applyToArg}).`,
          };
        }

        case 'format_range': {
          const address = String(args.address ?? '').trim();
          if (!address) return { error: 'Informe o intervalo (address).' };

          const sheet = getTargetSheet(context, args.sheetName);
          const range = sheet.getRange(address);

          if (typeof args.bold === 'boolean') range.format.font.bold = args.bold;
          if (typeof args.italic === 'boolean') range.format.font.italic = args.italic;
          if (typeof args.fontColor === 'string' && args.fontColor.trim()) {
            range.format.font.color = args.fontColor.trim();
          }
          if (typeof args.fontSize === 'number') {
            range.format.font.size = args.fontSize;
          }
          if (typeof args.fillColor === 'string' && args.fillColor.trim()) {
            range.format.fill.color = args.fillColor.trim();
          }

          const alignment = mapAlignment(args.horizontalAlignment);
          if (alignment) {
            range.format.horizontalAlignment = alignment;
          }

          if (typeof args.numberFormat === 'string' && args.numberFormat.trim()) {
            range.numberFormat = [[args.numberFormat.trim()]];
          }

          if (args.autoFitColumns) range.format.autofitColumns();
          if (args.autoFitRows) range.format.autofitRows();

          range.load('address');
          await context.sync();

          return {
            address: range.address,
            message: `Formatação aplicada em ${range.address}.`,
          };
        }

        case 'manage_sheets': {
          const action = String(args.action ?? '');
          const sheetName = String(args.sheetName ?? '').trim();
          if (!sheetName) return { error: 'Informe sheetName.' };

          const sheets = context.workbook.worksheets;

          if (action === 'create') {
            const added = sheets.add(sheetName);
            added.activate();
            added.load('name');
            await context.sync();
            return { message: `Aba "${added.name}" criada e ativada.`, sheetName: added.name };
          }

          if (action === 'rename') {
            const newName = String(args.newName ?? '').trim();
            if (!newName) return { error: 'Informe newName para renomear a aba.' };
            const target = sheets.getItem(sheetName);
            target.name = newName;
            await context.sync();
            return { message: `Aba "${sheetName}" renomeada para "${newName}".`, sheetName: newName };
          }

          if (action === 'activate') {
            const target = sheets.getItem(sheetName);
            target.activate();
            await context.sync();
            return { message: `Aba "${sheetName}" ativada.`, sheetName };
          }

          if (action === 'delete') {
            const target = sheets.getItem(sheetName);
            target.delete();
            await context.sync();
            return { message: `Aba "${sheetName}" excluída.` };
          }

          return { error: `Ação desconhecida: ${action}` };
        }

        case 'create_table': {
          const address = String(args.address ?? '').trim();
          if (!address) return { error: 'Informe o intervalo (address).' };

          const sheet = getTargetSheet(context, args.sheetName);
          const hasHeaders = typeof args.hasHeaders === 'boolean' ? args.hasHeaders : true;
          const table = sheet.tables.add(address, hasHeaders);

          if (typeof args.name === 'string' && args.name.trim()) {
            table.name = args.name.trim().replace(/\s+/g, '_');
          }
          if (typeof args.style === 'string' && args.style.trim()) {
            table.style = args.style.trim();
          }

          table.load(['name', 'style']);
          await context.sync();

          return {
            tableName: table.name,
            message: `Tabela "${table.name}" criada em ${address}.`,
          };
        }

        case 'sort_range': {
          const address = String(args.address ?? '').trim();
          if (!address) return { error: 'Informe o intervalo (address).' };

          const columnIndex = typeof args.columnIndex === 'number' ? args.columnIndex : 0;
          const ascending = typeof args.ascending === 'boolean' ? args.ascending : true;
          const hasHeaders = typeof args.hasHeaders === 'boolean' ? args.hasHeaders : true;

          const sheet = getTargetSheet(context, args.sheetName);
          const range = sheet.getRange(address);
          range.sort.apply(
            [
              {
                key: columnIndex,
                ascending,
              },
            ],
            false,
            hasHeaders
          );
          range.load('address');
          await context.sync();

          return {
            address: range.address,
            message: `Intervalo ${range.address} ordenado pela coluna ${columnIndex}.`,
          };
        }

        case 'create_chart': {
          const dataRangeAddr = String(args.dataRange ?? '').trim();
          if (!dataRangeAddr) return { error: 'Informe dataRange para criar o gráfico.' };

          const sheet = getTargetSheet(context, args.sheetName);
          const dataRange = sheet.getRange(dataRangeAddr);
          const chartType = mapChartType(args.chartType);
          const chart = sheet.charts.add(chartType, dataRange, Excel.ChartSeriesBy.auto);

          if (typeof args.title === 'string' && args.title.trim()) {
            chart.title.text = args.title.trim();
            chart.title.visible = true;
          }
          if (typeof args.top === 'number') chart.top = args.top;
          if (typeof args.left === 'number') chart.left = args.left;

          chart.load('name');
          await context.sync();

          return {
            chartName: chart.name,
            message: `Gráfico "${chart.name}" criado a partir de ${dataRangeAddr}.`,
          };
        }

        case 'modify_rows_cols': {
          const action = String(args.action ?? '');
          const address = String(args.address ?? '').trim();
          if (!address) return { error: 'Informe o intervalo (address).' };

          const sheet = getTargetSheet(context, args.sheetName);
          const range = sheet.getRange(address);

          switch (action) {
            case 'insert_rows':
              range.getEntireRow().insert(Excel.InsertShiftDirection.down);
              break;
            case 'delete_rows':
              range.getEntireRow().delete(Excel.DeleteShiftDirection.up);
              break;
            case 'insert_columns':
              range.getEntireColumn().insert(Excel.InsertShiftDirection.right);
              break;
            case 'delete_columns':
              range.getEntireColumn().delete(Excel.DeleteShiftDirection.left);
              break;
            default:
              return { error: `Ação inválida: ${action}` };
          }

          await context.sync();
          return { message: `Operação "${action}" executada em ${address}.` };
        }

        default:
          return { error: `Ferramenta desconhecida: ${name}` };
      }
    });
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Erro ao executar operação no Excel.',
    };
  }
}
