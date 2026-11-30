import {
  ConditionEvaluator,
  type ConditionSyntaxValidation,
  validateConditionSyntax
} from './condition.js';

export type RuntimeExpressionVariableValue = string | number | boolean;
export type RuntimeExpressionVariables = Readonly<
  Record<string, RuntimeExpressionVariableValue>
>;

export type RuntimeExpressionCompositionErrorCode =
  | 'RUNTIME_EXPRESSION_INVALID_VARIABLE_MAP'
  | 'RUNTIME_EXPRESSION_INVALID_VARIABLE_PROPERTY'
  | 'RUNTIME_EXPRESSION_INVALID_VARIABLE_VALUE'
  | 'RUNTIME_EXPRESSION_UNKNOWN_VARIABLE'
  | 'RUNTIME_EXPRESSION_INVALID_RESULT';

export class RuntimeExpressionCompositionError extends Error {
  constructor(
    readonly code: RuntimeExpressionCompositionErrorCode,
    message: string,
    readonly variableName?: string
  ) {
    super(message);
    this.name = 'RuntimeExpressionCompositionError';
  }
}

export interface RuntimeExpressionComposition {
  validateConditionSyntax(expression: string): ConditionSyntaxValidation;
  evaluateCondition(
    expression: string,
    variables: RuntimeExpressionVariables
  ): boolean;
  /**
   * Evaluate an expression of the same grammar to a value. The result is a string, a finite
   * number, or a boolean; any other result (null, undefined, NaN, an infinity) throws
   * `RUNTIME_EXPRESSION_INVALID_RESULT`.
   */
  evaluateValue(
    expression: string,
    variables: RuntimeExpressionVariables
  ): RuntimeExpressionVariableValue;
  releaseAll(): void;
}

function invalidVariableProperty(
  variableName: string,
  reason: string
): RuntimeExpressionCompositionError {
  return new RuntimeExpressionCompositionError(
    'RUNTIME_EXPRESSION_INVALID_VARIABLE_PROPERTY',
    `Runtime variable ${JSON.stringify(variableName)} ${reason}.`,
    variableName
  );
}

function snapshotVariables(
  variables: RuntimeExpressionVariables
): Readonly<Record<string, RuntimeExpressionVariableValue>> {
  if (variables === null || typeof variables !== 'object') {
    throw new RuntimeExpressionCompositionError(
      'RUNTIME_EXPRESSION_INVALID_VARIABLE_MAP',
      'Runtime variables must be a plain object.'
    );
  }

  let prototype: object | null;
  let descriptors: PropertyDescriptorMap;
  let symbols: symbol[];
  try {
    prototype = Object.getPrototypeOf(variables) as object | null;
    descriptors = Object.getOwnPropertyDescriptors(variables);
    symbols = Object.getOwnPropertySymbols(variables);
  } catch {
    throw new RuntimeExpressionCompositionError(
      'RUNTIME_EXPRESSION_INVALID_VARIABLE_MAP',
      'Runtime variables must be an inspectable plain object.'
    );
  }

  if (prototype !== Object.prototype && prototype !== null) {
    throw new RuntimeExpressionCompositionError(
      'RUNTIME_EXPRESSION_INVALID_VARIABLE_MAP',
      'Runtime variables must be a plain object.'
    );
  }
  if (symbols.length > 0) {
    throw new RuntimeExpressionCompositionError(
      'RUNTIME_EXPRESSION_INVALID_VARIABLE_PROPERTY',
      'Runtime variable names must be strings.'
    );
  }

  const snapshot = Object.create(null) as Record<
    string,
    RuntimeExpressionVariableValue
  >;
  for (const [name, descriptor] of Object.entries(descriptors)) {
    if (!descriptor.enumerable) {
      throw invalidVariableProperty(name, 'must be enumerable');
    }
    if (!('value' in descriptor)) {
      throw invalidVariableProperty(name, 'must be a data property');
    }
    const value = descriptor.value as unknown;
    if (
      (typeof value !== 'string' &&
        typeof value !== 'boolean' &&
        typeof value !== 'number') ||
      (typeof value === 'number' && !Number.isFinite(value))
    ) {
      throw new RuntimeExpressionCompositionError(
        'RUNTIME_EXPRESSION_INVALID_VARIABLE_VALUE',
        `Runtime variable ${JSON.stringify(name)} must be a string, finite number, or boolean.`,
        name
      );
    }
    snapshot[name] = value;
  }
  return Object.freeze(snapshot);
}

export function createRuntimeExpressionComposition(): RuntimeExpressionComposition {
  const evaluator = new ConditionEvaluator();

  function resolver(variables: RuntimeExpressionVariables) {
    const snapshot = snapshotVariables(variables);
    return (name: string) => {
      if (!Object.hasOwn(snapshot, name)) {
        throw new RuntimeExpressionCompositionError(
          'RUNTIME_EXPRESSION_UNKNOWN_VARIABLE',
          `Runtime variable ${JSON.stringify(name)} is not defined.`,
          name
        );
      }
      return snapshot[name];
    };
  }

  const composition: RuntimeExpressionComposition = {
    validateConditionSyntax,
    evaluateCondition(expression, variables) {
      return evaluator.evaluate(expression, resolver(variables));
    },
    evaluateValue(expression, variables) {
      const value = evaluator.evaluateValue(expression, resolver(variables));
      if (
        typeof value === 'string' ||
        typeof value === 'boolean' ||
        (typeof value === 'number' && Number.isFinite(value))
      ) {
        return value;
      }
      throw new RuntimeExpressionCompositionError(
        'RUNTIME_EXPRESSION_INVALID_RESULT',
        'Runtime expression must evaluate to a string, finite number, or boolean.'
      );
    },
    releaseAll() {
      evaluator.clearCache();
    }
  };
  return Object.freeze(composition);
}
