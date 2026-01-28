import React, { useState, useEffect } from 'react';
import ParameterEditor, { type Param, type Model } from './components/ParameterEditor';
import './App.css';

const initialParams: Param[] = [
  { id: 1, name: 'First Name', type: 'string' },
  { id: 2, name: 'Last Name', type: 'string' },
  { id: 3, name: 'Email', type: 'string' },
  { id: 4, name: 'Phone Number', type: 'string' },
];

const initialModel: Model = {
  paramValues: [
    { paramId: 1, value: 'John' },
    { paramId: 2, value: 'Doe' },
    { paramId: 4, value: '+1234567890' },
  ]
};

function App() {
  const [model, setModel] = useState<Model>(initialModel);
  const [savedModels, setSavedModels] = useState<Model[]>([]);

  const handleModelChange = (newModel: Model) => {
    setModel(newModel);
  };

  const handleSaveModel = () => {
    setSavedModels(prev => [...prev, model]);
    console.log('Saved model:', model); 
  };

  const handleReset = () => {
    setModel(initialModel);
    setSavedModels([]);
  };


  useEffect(() => {
    console.log('Model updated:', model);
  }, [model]);

  return (
    <div className="app-container">
      <header>
        <h1>Parameter Editor Test Task</h1>
        <p>Edit parameters and see the model update in real-time</p>
      </header>

      <div className="editor-container">
        <ParameterEditor 
          params={initialParams} 
          model={model} 
          onChange={handleModelChange}
        />
      </div>

      <div className="actions">
        <button onClick={handleSaveModel} className="btn btn-primary">
          Save Current Model
        </button>
        <button onClick={handleReset} className="btn btn-secondary">
          Reset
        </button>
      </div>

      {savedModels.length > 0 && (
        <div className="saved-models">
          <h3>Saved Models ({savedModels.length})</h3>
          <div className="models-list">
            {savedModels.map((savedModel, index) => (
              <div key={index} className="model-card">
                <div className="model-header">
                  <strong>Model #{index + 1}</strong>
                  <small>{new Date().toLocaleTimeString()}</small>
                </div>
                <pre>
                  {JSON.stringify(savedModel, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Debug*/}
      {/* <div style={{ marginTop: '2rem', padding: '1rem', background: '#f0f0f0', borderRadius: '4px' }}>
        <p>Model paramValues count: {model.paramValues.length}</p>
        <p>Last updated: {new Date().toLocaleTimeString()}</p>
      </div> */}
    </div>
  );
}

export default App;