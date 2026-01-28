import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, test, expect, vi } from 'vitest';
import { ParameterEditor, type Param, type Model, type ParameterEditorRef } from './components/ParameterEditor';

// Mock ref for testing
const createMockRef = () => {
  let current: ParameterEditorRef | null = null;
  return {
    get current() {
      return current;
    },
    set current(value: ParameterEditorRef | null) {
      current = value;
    }
  };
};

describe('ParameterEditor', () => {
  const mockParams: Param[] = [
    { id: 1, name: 'First Name', type: 'string' },
    { id: 2, name: 'Last Name', type: 'string' },
    { id: 3, name: 'Email', type: 'string' },
  ];

  const initialModel: Model = {
    paramValues: [
      { paramId: 1, value: 'John' },
      { paramId: 2, value: 'Doe' },
    ]
  };

  test('displays all parameters from params prop', () => {
    render(<ParameterEditor params={mockParams} model={initialModel} />);
    
    expect(screen.getByText('First Name:')).toBeTruthy();
    expect(screen.getByText('Last Name:')).toBeTruthy();
    expect(screen.getByText('Email:')).toBeTruthy();
  });

  test('correctly initializes values from model.paramValues', () => {
    render(<ParameterEditor params={mockParams} model={initialModel} />);
    
    const firstNameInput = screen.getByTestId('param-input-1') as HTMLInputElement;
    const lastNameInput = screen.getByTestId('param-input-2') as HTMLInputElement;
    const emailInput = screen.getByTestId('param-input-3') as HTMLInputElement;
    
    expect(firstNameInput.value).toBe('John');
    expect(lastNameInput.value).toBe('Doe');
    expect(emailInput.value).toBe('');
  });

  test('getModel() returns correct structure after changes', async () => {
    const mockRef = createMockRef();
    render(<ParameterEditor ref={mockRef} params={mockParams} model={initialModel} />);
    const user = userEvent.setup();
    
    const firstNameInput = screen.getByTestId('param-input-1');
    const emailInput = screen.getByTestId('param-input-3');
    
    await user.clear(firstNameInput);
    await user.type(firstNameInput, 'Jane');
    await user.type(emailInput, 'jane@example.com');
    
    // Test getModel() method
    if (mockRef.current) {
      const model = mockRef.current.getModel();
      expect(model.paramValues).toHaveLength(3);
      expect(model.paramValues).toEqual(
        expect.arrayContaining([
          { paramId: 1, value: 'Jane' },
          { paramId: 2, value: 'Doe' },
          { paramId: 3, value: 'jane@example.com' },
        ])
      );
    } else {
      throw new Error('Ref not set');
    }
  });

  test('updates input values correctly when user types', async () => {
    render(<ParameterEditor params={mockParams} model={initialModel} />);
    const user = userEvent.setup();
    
    const firstNameInput = screen.getByTestId('param-input-1');
    const lastNameInput = screen.getByTestId('param-input-2');
    const emailInput = screen.getByTestId('param-input-3');
    
    await user.clear(firstNameInput);
    await user.type(firstNameInput, 'Jane');
    
    await user.clear(lastNameInput);
    await user.type(lastNameInput, 'Smith');
    
    await user.type(emailInput, 'jane@example.com');
    
    expect((firstNameInput as HTMLInputElement).value).toBe('Jane');
    expect((lastNameInput as HTMLInputElement).value).toBe('Smith');
    expect((emailInput as HTMLInputElement).value).toBe('jane@example.com');
  });

  test('calls onChange callback with updated model', async () => {
    const handleChange = vi.fn();
    render(<ParameterEditor params={mockParams} model={initialModel} onChange={handleChange} />);
    const user = userEvent.setup();
    
    const emailInput = screen.getByTestId('param-input-3');
    await user.type(emailInput, 'test@example.com');
    
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalled();
    });
    
    const lastCall = handleChange.mock.calls[handleChange.mock.calls.length - 1][0];
    expect(lastCall.paramValues).toHaveLength(3);
    expect(lastCall.paramValues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ paramId: 1, value: 'John' }),
        expect.objectContaining({ paramId: 2, value: 'Doe' }),
        expect.objectContaining({ paramId: 3, value: 'test@example.com' }),
      ])
    );
  });

  test('maintains correct model structure after multiple updates', async () => {
    const mockRef = createMockRef();
    const { getByTestId } = render(<ParameterEditor ref={mockRef} params={mockParams} model={initialModel} />);
    const user = userEvent.setup();
    
    const firstNameInput = getByTestId('param-input-1');
    const emailInput = getByTestId('param-input-3');
    
    await user.clear(firstNameInput);
    await user.type(firstNameInput, 'Alice');
    await user.type(emailInput, 'alice@example.com');
    
    if (mockRef.current) {
      const model = mockRef.current.getModel();
      expect(model.paramValues).toHaveLength(3);
      expect(model.paramValues).toEqual(
        expect.arrayContaining([
          { paramId: 1, value: 'Alice' },
          { paramId: 2, value: 'Doe' },
          { paramId: 3, value: 'alice@example.com' },
        ])
      );
    }
  });

  test('handles empty params array gracefully', () => {
    const mockRef = createMockRef();
    render(<ParameterEditor ref={mockRef} params={[]} model={{ paramValues: [] }} />);
    
    expect(screen.getByTestId('parameter-editor')).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
    
    if (mockRef.current) {
      const model = mockRef.current.getModel();
      expect(model.paramValues).toHaveLength(0);
    }
  });

  test('adds new parameters to model when they are edited', async () => {
    const mockRef = createMockRef();
    render(<ParameterEditor ref={mockRef} params={mockParams} model={{ paramValues: [] }} />);
    const user = userEvent.setup();
    
    const firstNameInput = screen.getByTestId('param-input-1');
    await user.type(firstNameInput, 'New Value');
    
    await waitFor(() => {
      if (mockRef.current) {
        const model = mockRef.current.getModel();
        expect(model.paramValues).toHaveLength(3);
        expect(model.paramValues).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ paramId: 1, value: 'New Value' }),
            expect.objectContaining({ paramId: 2, value: '' }),
            expect.objectContaining({ paramId: 3, value: '' }),
          ])
        );
      }
    });
  });
});