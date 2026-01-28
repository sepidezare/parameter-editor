import React, { useState, useEffect, useCallback, useImperativeHandle, forwardRef } from 'react';

export type ParamValue = {
  paramId: number;
  value: string;
};

export type Model = {
  paramValues: ParamValue[];
};

export type Param = {
  id: number;
  name: string;
  type: 'string';
};

export type ParameterEditorProps = {
  params: Param[];
  model: Model;
  onChange?: (model: Model) => void; 
};

export type ParameterInputProps = {
  param: Param;
  value: string;
  onChange: (paramId: number, value: string) => void;
};

// Base Component 
const ParameterInput: React.FC<ParameterInputProps> = ({ param, value, onChange }) => {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(param.id, e.target.value);
  }, [param.id, onChange]);

  switch (param.type) {
    case 'string':
      return (
        <div className="parameter-input" style={{ marginBottom: '1rem' }}>
          <label htmlFor={`param-${param.id}`} style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
            {param.name}:
          </label>
          <input
            id={`param-${param.id}`}
            type="text"
            value={value}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ccc',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
            data-testid={`param-input-${param.id}`}
          />
        </div>
      );
    default:
      return null;
  }
};

export interface ParameterEditorRef {
  getModel: () => Model;
}

export const ParameterEditor = forwardRef<ParameterEditorRef, ParameterEditorProps>(({ 
  params, 
  model,
  onChange 
}, ref) => {
  const [paramValues, setParamValues] = useState<Map<number, string>>(() => {
    const map = new Map<number, string>();
    model.paramValues.forEach(pv => {
      map.set(pv.paramId, pv.value);
    });
    params.forEach(param => {
      if (!map.has(param.id)) {
        map.set(param.id, '');
      }
    });
    return map;
  });

  const handleParamChange = useCallback((paramId: number, value: string) => {
    setParamValues(prev => {
      const newValues = new Map(prev);
      newValues.set(paramId, value);
      return newValues;
    });
  }, []);

  const getModel = useCallback((): Model => {
    const paramValuesArray: ParamValue[] = [];
    paramValues.forEach((value, paramId) => {
      paramValuesArray.push({ paramId, value });
    });
    return { paramValues: paramValuesArray };
  }, [paramValues]);

  useImperativeHandle(ref, () => ({
    getModel
  }), [getModel]);

  useEffect(() => {
    if (onChange) {
      onChange(getModel());
    }
  }, [paramValues, onChange, getModel]);

  return (
    <div className="parameter-editor" data-testid="parameter-editor">
      <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>Parameter Editor</h3>
      <div style={{ marginBottom: '2rem' }}>
        {params.map(param => (
          <ParameterInput
            key={param.id}
            param={param}
            value={paramValues.get(param.id) || ''}
            onChange={handleParamChange}
          />
        ))}
      </div>
      <div 
        className="model-preview" 
        data-testid="model-preview"
        style={{
          background: '#f8f9fa',
          padding: '1rem',
          borderRadius: '4px',
          border: '1px solid #e9ecef'
        }}
      >
        <h4 style={{ marginBottom: '0.5rem', color: '#666' }}>Current Model (from getModel()):</h4>
        <pre style={{ fontSize: '0.875rem', overflow: 'auto' }}>
          {JSON.stringify(getModel(), null, 2)}
        </pre>
      </div>
    </div>
  );
});

ParameterEditor.displayName = 'ParameterEditor';

export default ParameterEditor;