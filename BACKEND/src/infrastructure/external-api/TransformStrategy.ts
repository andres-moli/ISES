import { ITransformStrategy } from '../../application/interfaces';

/**
 * Strategy Pattern: Different strategies for transforming Excel rows.
 * New transformations can be added without modifying existing code (OCP).
 */

// Default strategy: normalize keys to camelCase, trim strings, parse numbers
export class DefaultTransformStrategy implements ITransformStrategy {
  transform(rawData: Record<string, unknown>): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(rawData)) {
      const normalizedKey = this.toCamelCase(key.trim());

      if (typeof value === 'string') {
        const trimmed = value.trim();
        // Try to parse numbers
        const asNumber = Number(trimmed.replace(',', '.'));
        result[normalizedKey] = !isNaN(asNumber) && trimmed !== '' ? asNumber : trimmed;
      } else if (value === null || value === undefined) {
        result[normalizedKey] = null;
      } else {
        result[normalizedKey] = value;
      }
    }

    return {
      ...result,
      _transformedAt: new Date().toISOString(),
      _strategy: 'default',
    };
  }

  private toCamelCase(str: string): string {
    return str
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
        index === 0 ? word.toLowerCase() : word.toUpperCase()
      )
      .replace(/\s+/g, '');
  }
}

// Energy tariff strategy (specific to the uploaded Excel format)
export class EnergyTariffTransformStrategy implements ITransformStrategy {
  transform(rawData: Record<string, unknown>): Record<string, unknown> {
    return {
      operatorCode: rawData['CODIGO_OPERADOR'] ?? rawData['Código Operador'] ?? null,
      operatorName: rawData['NOMBRE_OPERADOR'] ?? rawData['Nombre Operador'] ?? null,
      tariffType: rawData['TIPO_TARIFA'] ?? rawData['Tipo Tarifa'] ?? null,
      baseRate: this.parseNumeric(rawData['TARIFA_BASE'] ?? rawData['Tarifa Base']),
      currency: rawData['MONEDA'] ?? 'COP',
      validFrom: rawData['VIGENCIA_DESDE'] ?? null,
      validTo: rawData['VIGENCIA_HASTA'] ?? null,
      rawData,
      _transformedAt: new Date().toISOString(),
      _strategy: 'energy_tariff',
    };
  }

  private parseNumeric(value: unknown): number | null {
    if (value === null || value === undefined) return null;
    const num = Number(String(value).replace(',', '.'));
    return isNaN(num) ? null : num;
  }
}

// Factory Pattern: Create the right strategy based on context
export class TransformStrategyFactory {
  static create(type: string): ITransformStrategy {
    switch (type) {
      case 'energy_tariff':
        return new EnergyTariffTransformStrategy();
      case 'default':
      default:
        return new DefaultTransformStrategy();
    }
  }
}
